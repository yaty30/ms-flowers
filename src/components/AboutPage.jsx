import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { assetUrl } from "@/lib/utils";

export default function AboutPage() {
  const { t } = useTranslation();

  return (
    <main className="py-12 md:py-16 lg:py-20">
      <div className="page-container">
        {/* Editorial Manifesto Header */}
        <header className="mx-auto max-w-[760px] text-center">
          <img
            src={assetUrl("/images/brand/logo.svg")}
            alt="MS Flowers Handcrafts"
            className="mx-auto mb-5 h-[176px] w-[176px] object-contain md:mb-6 md:h-[212px] md:w-[212px]"
          />
          <p className="mb-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-olive">
            {t("aboutPage.eyebrow")}
          </p>
          <h1 className="font-serif text-[clamp(2rem,4vw,3.35rem)] font-normal leading-[1.18] tracking-[-0.015em] text-foreground">
            {t("aboutPage.headline")}
          </h1>
          <p className="mx-auto mt-5 max-w-[560px] text-[15px] leading-[1.8] text-muted-foreground md:text-[16px]">
            {t("aboutPage.lead")}
          </p>
        </header>

        {/* Editorial Split: Studio Photography + Philosophy & Aesthetic */}
        <section className="mt-12 grid grid-cols-1 items-center gap-10 border-t border-border pt-12 md:mt-16 md:grid-cols-[minmax(0,46fr)_minmax(0,54fr)] md:gap-12 md:pt-16 lg:gap-16">
          <div className="overflow-hidden rounded-[10px] bg-studio">
            <img
              src={assetUrl("/images/unboxing/packaging.jpg")}
              alt={t("aboutPage.photoAlt")}
              className="aspect-[4/5] w-full object-cover"
              loading="eager"
            />
          </div>

          <div className="space-y-10 md:space-y-12">
            <div>
              <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-olive">
                {t("aboutPage.philosophyEyebrow")}
              </p>
              <h2 className="font-serif text-[26px] font-normal leading-[1.25] text-foreground md:text-[30px]">
                {t("aboutPage.philosophyTitle")}
              </h2>
              <p className="mt-4 text-[15px] leading-[1.8] text-muted-foreground">
                {t("aboutPage.philosophyBody1")}
              </p>
              <p className="mt-3.5 text-[15px] leading-[1.8] text-muted-foreground">
                {t("aboutPage.philosophyBody2")}
              </p>
            </div>

            <div className="border-t border-border pt-8 md:pt-10">
              <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-olive">
                {t("aboutPage.craftEyebrow")}
              </p>
              <h2 className="font-serif text-[26px] font-normal leading-[1.25] text-foreground md:text-[30px]">
                {t("aboutPage.craftTitle")}
              </h2>
              <p className="mt-4 text-[15px] leading-[1.8] text-muted-foreground">
                {t("aboutPage.craftBody1")}
              </p>
              <p className="mt-3.5 text-[15px] leading-[1.8] text-muted-foreground">
                {t("aboutPage.craftBody2")}
              </p>
            </div>
          </div>
        </section>

        {/* Quiet Editorial Footer CTA */}
        <section className="mt-14 border-t border-border pt-12 text-center md:mt-20 md:pt-16">
          <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-olive">
            {t("aboutPage.collectionsEyebrow")}
          </p>
          <h2 className="mx-auto max-w-[540px] font-serif text-[26px] font-normal leading-[1.3] text-foreground md:text-[32px]">
            {t("aboutPage.collectionsTitle")}
          </h2>
          <p className="mx-auto mt-3.5 max-w-[520px] text-[15px] leading-[1.75] text-muted-foreground">
            {t("aboutPage.collectionsBody")}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button
              asChild
              size="lg"
              className="h-12 bg-botanical px-7 text-[12.5px] font-medium uppercase tracking-[0.12em] text-primary-foreground hover:bg-botanical/90"
            >
              <Link to="/#collection">
                <span>{t("aboutPage.exploreCta")}</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-12 px-6 text-[12.5px] font-medium uppercase tracking-[0.12em]"
            >
              <Link to="/contact">{t("contactPage.navLabel")}</Link>
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}
