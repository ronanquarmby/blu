"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { TextReveal } from "@/lib/rde";
import { cartridgePlan } from "@/lib/content/filters";

export function CartridgePlan() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="cartridges" className="scroll-mt-28 bg-white py-16 md:py-24">
      <div className="blu-container-wide">
        <div className="max-w-2xl">
          <TextReveal>
            <p className="text-[0.68rem] font-medium uppercase tracking-[0.24em] text-blu-teal">
              Cartridge care
            </p>
          </TextReveal>
          <TextReveal delay={0.06}>
            <h2 className="mt-3 font-display text-[clamp(1.85rem,4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-blu-deep">
              One change every 6 months. The rest, once a year.
            </h2>
          </TextReveal>
          <TextReveal delay={0.1}>
            <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-blu-muted md:text-lg">
              Starter cartridges come with the 600G. After that, the PPC pre-filter is the stage
              replaced every 6 months. The RO membrane and the T33 taste cartridge are replaced
              once a year.
            </p>
          </TextReveal>
        </div>

        <ul className="mt-10 grid gap-4 lg:grid-cols-3">
          {cartridgePlan.map((item, index) => (
            <motion.li
              key={item.id}
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: reduceMotion ? 0 : index * 0.06 }}
            >
              <Link
                href={item.href}
                className="group flex h-full cursor-pointer flex-col rounded-3xl border border-blu-deep/10 bg-[#F4F7FA] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(2,37,52,0.08)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-blu-teal">
                    {item.title}
                  </p>
                  <span
                    className={`rounded-full px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.12em] ${
                      item.id === "ppc"
                        ? "bg-[#f4b942] text-[#022534]"
                        : "bg-blu-teal/10 text-blu-teal"
                    }`}
                  >
                    {item.cadence}
                  </span>
                </div>
                <div className="relative mx-auto mt-4 h-36 w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt=""
                    className="absolute inset-0 h-full w-full object-contain transition duration-500 group-hover:scale-105"
                  />
                </div>
                <h3 className="mt-2 font-display text-2xl font-semibold text-blu-deep">{item.name}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-blu-muted">{item.detail}</p>
                <span className="mt-4 text-sm font-medium text-blu-teal">View cartridge →</span>
              </Link>
            </motion.li>
          ))}
        </ul>

        <div className="mt-6 rounded-3xl border border-blu-deep/10 bg-[#022534] p-6 text-white md:p-8">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#f4b942]">
            Cartridge subscription
          </p>
          <h3 className="mt-3 max-w-[22ch] font-display text-2xl font-semibold tracking-[-0.02em] md:text-3xl">
            Add it when you buy the filter.
          </h3>
          <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-white/80 md:text-base">
            The plan follows the same rhythm: a PPC every 6 months, and the RO membrane and T33
            once a year. It is offered at a discount to buying those cartridges one by one. The
            subscription price is still to be confirmed, so it cannot be added to the cart yet.
          </p>
        </div>
      </div>
    </section>
  );
}
