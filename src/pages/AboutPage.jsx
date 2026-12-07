import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Award, MapPin, Scissors, Sparkles } from "lucide-react";
import { BRAND_CONFIG } from "../config/brand";
import { STORY_MILESTONES } from "../data/content";
import { assetUrl } from "../utils/assetUrl";

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-20">
      {/* Intro */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-6 space-y-6"
        >
          <p className="text-xs uppercase tracking-[0.28em] text-[#C6A46C] font-semibold">
            Established {BRAND_CONFIG.established} • {BRAND_CONFIG.shortAddress}
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl font-semibold leading-[1.05]">
            The Story of{" "}
            <span className="italic text-[#C6A46C]">
              {BRAND_CONFIG.brandName}
            </span>
          </h1>
          <p className="text-base text-[var(--text-muted)] leading-relaxed">
            Born in 2014 at College Stop, Gilankar Nagar, Malegaon (Nashik),{" "}
            {BRAND_CONFIG.brandName} brings international menswear aesthetics,
            architectural tailoring, and royal Indian festive couture under one
            roof.
          </p>
          <p className="text-base text-[var(--text-muted)] leading-relaxed">
            Every shirt, trouser, blazer, and Bandhgala in our showroom is
            curated for men who value quiet confidence, crisp drape, and tactile
            natural fabrics over fleeting trends.
          </p>
          <div className="pt-2 flex flex-wrap gap-4">
            <Link
              to="/shop"
              className="px-7 py-3.5 rounded-full bg-[#111111] text-[#F7F6F2] dark:bg-[#C6A46C] dark:text-[#111111] text-xs uppercase tracking-[0.22em] font-semibold inline-flex items-center gap-2"
            >
              Explore Collection <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="px-7 py-3.5 rounded-full border border-[var(--border-subtle)] hover:border-[#C6A46C] text-xs uppercase tracking-[0.22em] font-semibold"
            >
              Visit Flagship
            </Link>
          </div>
        </motion.div>

        <div className="lg:col-span-6 relative aspect-[4/3] rounded-3xl overflow-hidden border border-[var(--border-subtle)] shadow-xl">
          <img
            src={assetUrl("images/story-atelier.jpg")}
            alt="Sai Collection Tailoring Craft"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: Scissors,
            title: "Precision Silhouettes",
            desc: "Each garment is patterned for balanced shoulder structure, clean chest drape, and comfortable stride.",
          },
          {
            icon: Award,
            title: "Noble Textiles",
            desc: "From 120s Egyptian Giza cotton and Belgian flax linen to Super 110s wool and raw matka silk.",
          },
          {
            icon: Sparkles,
            title: "Personal Styling",
            desc: "Our Gilankar Nagar stylists guide grooms, executives, and everyday dressers with tailored advice.",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="p-7 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3"
          >
            <div className="w-11 h-11 rounded-full bg-[#C6A46C]/15 text-[#C6A46C] flex items-center justify-center">
              <item.icon className="w-5 h-5" />
            </div>
            <h2 className="font-editorial text-2xl font-semibold">
              {item.title}
            </h2>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {item.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Heritage Banner */}
      <div className="p-8 sm:p-12 rounded-3xl bg-[#111111] text-[#F7F6F2] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs uppercase tracking-[0.26em] text-[#C6A46C]">
            Visit Our Boutique
          </p>
          <h2 className="font-editorial text-3xl sm:text-5xl font-semibold">
            Experience the Fabrics in Person
          </h2>
          <p className="text-sm text-white/75 flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-[#C6A46C] shrink-0 mt-1" />
            <span>{BRAND_CONFIG.address}</span>
          </p>
        </div>
        <div className="lg:col-span-5 space-y-3">
          {STORY_MILESTONES.map((m) => (
            <div key={m.number} className="flex gap-3 text-xs text-white/80">
              <span className="text-[#C6A46C] font-mono font-bold">
                {m.number}
              </span>
              <span>
                {m.title} — {m.description}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
