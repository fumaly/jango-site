import Aurora from '../components/backgrounds/aurora';
import NoiseOverlay from '../components/backgrounds/noise-overlay';
import { BlurIn } from '../components/animations/reveal';
import { PrimaryButton } from '../components/buttons/buttons';
import { SmartLink } from '../components/smart-link';

export const metadata = {
  title: 'Not found - Jango',
};

/**
 * The 404 page mirrors the marketing error boundary: a grayscaled aurora
 * (the same shader with monochrome color stops) and a blurred-in message.
 */
export default function NotFound() {
  return (
    <div class="relative min-h-[100svh] overflow-hidden flex justify-center">
      <div class="absolute inset-0 bg-gradient-to-r from-[#050303] via-[#8a2222] to-[#050303]" />
      <div class="absolute inset-0 bg-gradient-to-r from-[#050303] via-[#111] to-[#050303] opacity-0 animate-fade-in" />
      <div class="absolute inset-0 z-0 pointer-events-none">
        <Aurora stops="gray" glowColor="#444" />
        <NoiseOverlay />
      </div>
      <div class="w-full relative z-10 flex justify-center items-center px-5">
        <div class="centered text-center flex flex-col items-center">
          <h1 class="lg:text-[12rem] text-5xl md:text-7xl lg:leading-[0.95] leading-[1.1] font-medium max-w-4xl self-center px-4 sm:px-0">
            <BlurIn>404</BlurIn>
          </h1>
          <BlurIn delay={0.35}>
            <p class="mt-10 sm:mt-16 sm:text-sm text-[0.8rem] font-light font-mono opacity-80 max-w-2xl sm:leading-[24px] leading-[22px] lg:p-0 px-8">
              This page could not be found — the route did not match any page
              or API route.
            </p>
          </BlurIn>
          <div class="mt-12">
            <BlurIn delay={0.7} distance={10}>
              <SmartLink href="/">
                <span class="inline-block">
                  <PrimaryButton>Go home</PrimaryButton>
                </span>
              </SmartLink>
            </BlurIn>
          </div>
        </div>
      </div>
    </div>
  );
}
