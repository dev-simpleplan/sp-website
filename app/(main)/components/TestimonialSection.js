"use client";
import { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import brandImg from "../../_shared/components/images/test-brand-img.svg";
import reviewStarImg from "./images/review-star.svg";
import { getImageUrl } from "../../_shared/components/getImageUrl";


export default function TestimonialSection({ id, data, showReviewStars = false }) {
  const swiperRef = useRef(null);

  if (!data) return null;

  const testimonials = data?.testimonial_data || [];

  return (
    <section className="testimonial-section" id={id}>
      <div className="container">
        <div className="testimonial-slider-wrap gap-left">
          <Swiper
            onSwiper={(swiper) => (swiperRef.current = swiper)}
            slidesPerView={1}
            spaceBetween={0}
            loop={false}
            rewind={true}
            breakpoints={{
              // 480:  { slidesPerView: 1, spaceBetween: 0 },
              768:  { slidesPerView: 1.4, spaceBetween: 50 },
              1024: { slidesPerView: 1.7, spaceBetween: 100 },
            }}
          >
            {testimonials.map((t) => (
              <SwiperSlide key={t.id}>
                <div className="testimonial-block">
                  <div className="ts-platform">
                    <div className="ts-brand-logo">
                      {showReviewStars ? (
                        <img src={reviewStarImg.src} alt="5 star review" className="icon ts-star-icon" />
                      ) : (
                        <img src={brandImg.src} alt="Platform" className="icon" />
                      )}
                    </div>
                  </div>
                  <p className="ts-quote">{t.testimonial_text?.[0]?.children?.[0]?.text}</p>
                  <div className="author">
                    {t.user_image?.url && (
                      <div className="author-img">
                        <img
                          src={getImageUrl(t.user_image, undefined, 240)}
                          alt={t.user_name}
                          className="img"
                        />
                      </div>
                    )}
                    <div className="author-details">
                      <p className="author-name">{t.user_name}</p>
                      <p className="author-desig">{t.user_designation}</p>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
        <div className="testimonial-top gap-left">
          <div className="testimonial-nav">
            <button className="ts-nav-btn" onClick={() => swiperRef.current?.slidePrev()} aria-label="Previous">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <button className="ts-nav-btn" onClick={() => swiperRef.current?.slideNext()} aria-label="Next">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}