import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Product } from '../types';

// Define the expected structure for items in the Gemini response
interface GeminiRecommendationItem {
  productId: string;
  justification: string;
}

interface GeminiResponse {
  premiumAlternatives: GeminiRecommendationItem[];
  affordableAlternatives: GeminiRecommendationItem[];
}

export interface ProductWithJustification {
  product: Product;
  justification: string;
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const GEMINI_MODEL = 'gemini-2.5-flash-preview-04-17';

export const fetchProductAlternatives = async (
  currentProduct: Product,
  allProducts: Product[]
): Promise<{ premiumAlternatives: ProductWithJustification[], affordableAlternatives: ProductWithJustification[] }> => {
  // Filter out the current product from the list of all products
  const otherProducts = allProducts.filter(p => p.id !== currentProduct.id);

  if (otherProducts.length === 0) {
    return { premiumAlternatives: [], affordableAlternatives: [] };
  }

  // To save tokens and stay relevant, send only essential product info to Gemini
  const productInfoForPrompt = otherProducts.map(p => ({
    id: p.id,
    name: p.name,
    price: p.price,
    category: p.category,
    description: p.description.substring(0, 150) + (p.description.length > 150 ? "..." : "") // Limit description length
  }));
  
  const currentProductInfoForPrompt = {
    id: currentProduct.id,
    name: currentProduct.name,
    price: currentProduct.price,
    category: currentProduct.category,
    description: currentProduct.description.substring(0, 150) + (currentProduct.description.length > 150 ? "..." : "")
  };


  const prompt = `
    You are an expert product recommendation assistant for an e-commerce platform called Pondeer.
    The user is currently viewing the following product:
    Current Product:
    - ID: ${currentProductInfoForPrompt.id}
    - Name: ${currentProductInfoForPrompt.name}
    - Price: $${currentProductInfoForPrompt.price.toFixed(2)}
    - Category: ${currentProductInfoForPrompt.category}
    - Description: ${currentProductInfoForPrompt.description}

    Here is a list of other available products on Pondeer (note prices and descriptions):
    ${JSON.stringify(productInfoForPrompt)}

    Please analyze this list and recommend:
    1.  Up to 3 "Premium Alternatives": These should be products from the list that are of noticeably higher price (e.g., 1.5x or more), potentially with names or descriptions suggesting higher quality or more features, within the same category if possible. For each, provide its product ID (from the list above) and a brief (1-2 sentence) justification for why it's a good premium alternative.
    2.  Up to 3 "Affordable Options": These should be products from the list that are noticeably lower in price (e.g., 0.7x or less) but still offer good value and serve a similar purpose or are in the same category. For each, provide its product ID (from the list above) and a brief (1-2 sentence) justification for why it's a good affordable alternative.

    Your response MUST be a valid JSON object in the following format. Do not include any text, comments, or markdown outside this JSON structure:
    {
      "premiumAlternatives": [
        { "productId": "string", "justification": "string" }
      ],
      "affordableAlternatives": [
        { "productId": "string", "justification": "string" }
      ]
    }

    Focus on products from the same category as the current product if possible.
    Ensure justifications are concise and directly related to the product's price, name, or description.
    If no suitable alternatives are found for a category (premium or affordable), return an empty array for that category.
    Do not recommend the current product itself.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    let jsonStr = response.text.trim();
    const fenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s;
    const match = jsonStr.match(fenceRegex);
    if (match && match[2]) {
      jsonStr = match[2].trim();
    }
    
    const parsedResponse = JSON.parse(jsonStr) as GeminiResponse;

    const mapToProductWithJustification = (recs: GeminiRecommendationItem[]): ProductWithJustification[] => {
      return recs.map(rec => {
        const product = allProducts.find(p => p.id === rec.productId);
        return product ? { product, justification: rec.justification } : null;
      }).filter(Boolean) as ProductWithJustification[];
    };

    return {
      premiumAlternatives: mapToProductWithJustification(parsedResponse.premiumAlternatives || []),
      affordableAlternatives: mapToProductWithJustification(parsedResponse.affordableAlternatives || [])
    };

  } catch (error) {
    console.error("Error fetching product alternatives from Gemini:", error);
    // In case of error, return empty arrays to avoid breaking the UI
    return { premiumAlternatives: [], affordableAlternatives: [] };
  }
};
