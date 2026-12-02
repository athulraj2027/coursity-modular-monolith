import { APP_BRAND } from "@/constants/brand"

export interface HeroConfig {
  brandName: string
  subheading: string
  tagline?: string
}

export const HERO_CONTENT: HeroConfig = {
  brandName: APP_BRAND.name,
  subheading:
    "Master modern software engineering, AI systems, and cloud architectures. Learn through structured video curriculums, interactive live classroom streams, and real-time AI voice interview vetting.",
}
