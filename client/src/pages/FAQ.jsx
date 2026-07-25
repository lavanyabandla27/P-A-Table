import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ChevronDown } from 'lucide-react';

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      question: "How do I secure an invitation to a dinner gathering?",
      answer: "Entry is strictly invitation-only. Prospective guests must submit a detailed application detailing their creative backgrounds and gastronomic interests. Our selection board reviews submissions to construct cohesive tables of exactly ten guests."
    },
    {
      question: "Where are the dinner gatherings hosted?",
      answer: "The precise coordinate locations are undisclosed. Gatherings take place in secret penthouses, hidden art ateliers, and historical cellars in Manhattan. Confirmed members receive coordinate directions and a scan-pass QR key exactly 24 hours prior to the event."
    },
    {
      question: "What is the policy regarding dress codes?",
      answer: "Each themed chapter outlines its aesthetic dress code. By default, assemblies require strict formal dress—Black Tie Elegant. We invite members to interpret theme colors into their attire."
    },
    {
      question: "Can I bring a guest or change my reservation?",
      answer: "No. Seat reservations are strictly personal and non-transferable due to our precise 10-seat limit. If you decline an invitation, your ticket is recycled back into the registry pool to promote waitlisted candidates."
    },
    {
      question: "How are dietary requirements managed?",
      answer: "Guests submit their allergies and culinary choices during registration. The executive chef curates modifications to the menu so that every course remains safe and aligned for all ten guests."
    }
  ];

  const toggleAccordion = (idx) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <div className="bg-luxury-black min-h-screen py-16 px-6 lg:px-8 max-w-3xl mx-auto relative flex flex-col justify-center">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-luxury-gold/5 blur-[90px] pointer-events-none"></div>

      {/* Header */}
      <div className="text-center max-w-xl mx-auto mt-10 mb-16 space-y-4">
        <span className="text-luxury-gold text-xs uppercase tracking-[0.3em] font-semibold flex items-center justify-center">
          <Sparkles size={12} className="mr-1.5" />
          The Ledger
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold font-playfair">Inquiries & Protocol</h1>
        <p className="text-luxury-muted text-xs leading-relaxed">
          Operational policies and seat registration systems explained.
        </p>
        <div className="w-12 h-[1px] bg-luxury-gold mx-auto my-6"></div>
      </div>

      {/* Accordion List */}
      <div className="space-y-4 relative z-10">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div 
              key={idx} 
              className="glassmorphism rounded border border-white/5 overflow-hidden transition-colors"
            >
              <button
                onClick={() => toggleAccordion(idx)}
                className="w-full px-6 py-5 flex justify-between items-center text-left text-sm font-semibold tracking-wide text-white/90 hover:text-luxury-gold transition-colors focus:outline-none cursor-pointer"
              >
                <span>{faq.question}</span>
                <ChevronDown 
                  size={16} 
                  className={`text-luxury-gold transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} 
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="px-6 pb-5 text-xs text-luxury-muted leading-relaxed border-t border-white/5 pt-4">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

    </div>
  );
};

export default FAQ;
