import Hero from "@/components/Hero";
import {
  Marquee,
  StatsStrip,
  ShowcaseSlider,
  DestinationsSection,
  FeaturedTours,
  WhyUs,
  ReviewsSection,
  CTABand,
} from "@/components/home";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Marquee />
      <StatsStrip />
      <ShowcaseSlider />
      <DestinationsSection />
      <FeaturedTours />
      <WhyUs />
      <ReviewsSection />
      <CTABand />
    </>
  );
}
