'use client'

import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Autoplay } from 'swiper/modules';
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Star, Quote } from 'lucide-react';

import 'swiper/css';
import 'swiper/css/pagination';

interface Testimonial {
  id: string;
  name: string;
  role: string;
  text: string;
  rating: number;
  avatarText: string;
}

const testimonials: Testimonial[] = [
  { id: '1', name: 'Charles Nyaoke', role: 'First-time Buyer', avatarText: 'CN', text: 'Reskrow made buying my first home a breeze! The platform was easy to use, and their escrow service gave me complete peace of mind throughout the entire process.', rating: 5 },
  { id: '2', name: 'Brenda Cheruiyot', role: 'Property Seller', avatarText: 'BC', text: 'Reskrow simplified the complexities of real estate. Their escrow service was invaluable — security and transparency from start to finish.', rating: 5 },
  { id: '3', name: 'Dennis Oliech', role: 'Landlord', avatarText: 'DO', text: 'I was impressed by the professionalism and efficiency of the Reskrow team. Selling my property was a completely stress-free experience.', rating: 4 },
  { id: '4', name: 'Esther Achieng', role: 'Investment Buyer', avatarText: 'EA', text: 'Reskrow is a game-changer in the Kenyan real estate industry. The platform is user-friendly, and their escrow service is top-notch.', rating: 5 },
  { id: '5', name: 'Grace Wanjiku', role: 'Property Buyer', avatarText: 'GW', text: 'Reskrow exceeded my expectations. Their team was knowledgeable and helpful, and the escrow service made the entire process seamless.', rating: 5 },
  { id: '6', name: 'James Mwangi', role: 'Real Estate Investor', avatarText: 'JM', text: 'I am extremely satisfied with Reskrow\'s services. The platform is innovative and their escrow service is completely trustworthy.', rating: 4 },
];

export const TestimonialsSection: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <section className={`py-20 bg-primary dark:bg-slate-950 ${className}`}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-accent font-semibold text-sm uppercase tracking-widest mb-2">Testimonials</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white" style={{ fontFamily: 'var(--font-playfair), Georgia, serif' }}>
            What Our Clients Say
          </h2>
          <p className="text-white/60 mt-3 max-w-xl mx-auto">
            Real stories from people who found their dream properties and completed secure transactions with Reskrow.
          </p>
        </div>

        <Swiper
          modules={[Pagination, Autoplay]}
          pagination={{ clickable: true }}
          autoplay={{ delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true }}
          loop
          spaceBetween={24}
          slidesPerView={1}
          breakpoints={{
            640: { slidesPerView: 1 },
            768: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          className="pb-12"
        >
          {testimonials.map((t) => (
            <SwiperSlide key={t.id}>
              <div className="bg-white/10 dark:bg-white/5 backdrop-blur-sm border border-white/15 rounded-2xl p-6 h-full flex flex-col gap-4">
                <Quote className="h-7 w-7 text-accent opacity-60" />

                <p className="text-white/85 text-sm leading-relaxed flex-1">
                  {t.text}
                </p>

                <div className="flex gap-0.5 mb-1">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 text-accent fill-accent" />
                  ))}
                  {Array.from({ length: 5 - t.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 text-white/20 fill-white/10" />
                  ))}
                </div>

                <div className="flex items-center gap-3 pt-3 border-t border-white/10">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-accent text-primary text-xs font-bold">
                      {t.avatarText}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-white text-sm font-semibold leading-none mb-0.5">{t.name}</p>
                    <p className="text-white/50 text-xs">{t.role}</p>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};
