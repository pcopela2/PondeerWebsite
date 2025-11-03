'use client';

import { TestimonialsSection } from '@/types';
import { StarIcon } from '@heroicons/react/24/solid';

interface TestimonialsRendererProps {
  section: TestimonialsSection;
}

export default function TestimonialsRenderer({ section }: TestimonialsRendererProps) {
  const { title, testimonials, layout } = section.settings;

  if (testimonials.length === 0) {
    return (
      <div className="p-8 text-center">
        {title && <h2 className="text-2xl font-bold text-gray-800 mb-6">{title}</h2>}
        <p className="text-gray-600">No testimonials added</p>
      </div>
    );
  }

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <StarIcon
        key={i}
        className={`h-4 w-4 ${
          i < rating ? 'text-yellow-400' : 'text-gray-300'
        }`}
      />
    ));
  };

  return (
    <div className="p-8 bg-gray-50">
      {title && <h2 className="text-2xl font-bold text-gray-800 mb-8 text-center">{title}</h2>}
      
      {layout === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="bg-white rounded-lg shadow-md p-6">
              {testimonial.rating && (
                <div className="flex mb-4">
                  {renderStars(testimonial.rating)}
                </div>
              )}
              <blockquote className="text-gray-700 mb-4 italic">
                "{testimonial.text}"
              </blockquote>
              <div className="flex items-center">
                {testimonial.avatar && (
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.author}
                    className="w-10 h-10 rounded-full mr-3"
                  />
                )}
                <div>
                  <p className="font-semibold text-gray-800">{testimonial.author}</p>
                  {testimonial.role && (
                    <p className="text-sm text-gray-600">{testimonial.role}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="max-w-4xl mx-auto">
          <div className="relative">
            <div className="overflow-hidden">
              <div className="flex space-x-6">
                {testimonials.map((testimonial, index) => (
                  <div key={index} className="flex-shrink-0 w-full bg-white rounded-lg shadow-md p-8">
                    {testimonial.rating && (
                      <div className="flex justify-center mb-4">
                        {renderStars(testimonial.rating)}
                      </div>
                    )}
                    <blockquote className="text-gray-700 mb-6 italic text-center text-lg">
                      "{testimonial.text}"
                    </blockquote>
                    <div className="flex items-center justify-center">
                      {testimonial.avatar && (
                        <img
                          src={testimonial.avatar}
                          alt={testimonial.author}
                          className="w-12 h-12 rounded-full mr-4"
                        />
                      )}
                      <div className="text-center">
                        <p className="font-semibold text-gray-800">{testimonial.author}</p>
                        {testimonial.role && (
                          <p className="text-sm text-gray-600">{testimonial.role}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
