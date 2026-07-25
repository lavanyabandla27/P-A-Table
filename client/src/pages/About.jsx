import React from 'react';
import { motion } from 'framer-motion';
import { Eye, ShieldAlert, Award, Coffee } from 'lucide-react';

const About = () => {
  const values = [
    {
      icon: <Award className="text-luxury-gold" size={24} />,
      title: "Gastronomic Mastery",
      desc: "Each menu is a custom theatrical script. Edible gold, forest-shaved truffles, and custom wine pairings designed to provoke conversation."
    },
    {
      icon: <Eye className="text-luxury-gold" size={24} />,
      title: "Extreme Exclusivity",
      desc: "Exactly ten guests. No more, no less. The alignment of attendees is meticulously curated to produce rich intellectual and creative synergies."
    },
    {
      icon: <ShieldAlert className="text-luxury-gold" size={24} />,
      title: "Secretive Concierge",
      desc: "Venues remain hidden until the final invite checks. Passcodes and static coordinates are unlocked strictly via encrypted QR access keys."
    }
  ];

  return (
    <div className="bg-luxury-black min-h-screen py-20 px-6 lg:px-8 max-w-7xl mx-auto relative overflow-hidden">
      
      {/* Background radial accent */}
      <div className="absolute top-1/3 right-0 w-96 h-96 rounded-full bg-luxury-gold/5 blur-[100px] pointer-events-none"></div>

      {/* Title */}
      <div className="text-center max-w-3xl mx-auto mt-10 mb-20 space-y-4">
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-luxury-gold text-xs uppercase tracking-[0.3em] font-semibold"
        >
          The Concept
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-4xl sm:text-5xl font-bold font-playfair"
        >
          Philosophy of the Ten
        </motion.h1>
        <div className="w-12 h-[1px] bg-luxury-gold mx-auto my-6"></div>
      </div>

      {/* Main Philosophy Narrative */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-24">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="space-y-6 text-luxury-muted text-sm leading-relaxed"
        >
          <h2 className="text-2xl font-playfair text-white font-medium">Gastronomy, Secrecy, and Synergy</h2>
          <p>
            At P&A Table, we believe that dinner should be more than a sequence of courses; it should be an intellectual and sensory sanctuary. We reject the commoditized restaurant industry in favor of something intimate, ephemeral, and theatrical.
          </p>
          <p>
            By restricting each gathering to exactly ten guests, we foster a singular group dynamic. Conversations flow around a unified center, friendships are forged under soft candle fire, and the boundaries between the chef, the artist, and the guest dissolve.
          </p>
          <p className="border-l border-luxury-gold pl-4 italic text-white/80 py-1">
            "Food is the medium. Connection is the purpose. The table is the stage."
          </p>
        </motion.div>

        {/* Narrative Image Cover */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="h-80 sm:h-[400px] rounded-lg overflow-hidden glassmorphism relative"
        >
          <img
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1200"
            alt="Intimate Supper Setup"
            className="w-full h-full object-cover opacity-60 filter grayscale contrast-125"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-luxury-black/35 to-transparent"></div>
        </motion.div>
      </div>

      {/* Pillars Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-10 border-t border-white/5">
        {values.map((v, i) => (
          <motion.div
            key={v.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: i * 0.15 }}
            className="p-6 glassmorphism rounded space-y-4 hover:border-luxury-gold/35 transition-colors"
          >
            <div className="w-12 h-12 rounded-full bg-luxury-gold/5 flex items-center justify-center border border-luxury-gold/15">
              {v.icon}
            </div>
            <h3 className="text-base font-semibold tracking-wider text-white">{v.title}</h3>
            <p className="text-luxury-muted text-xs leading-relaxed">{v.desc}</p>
          </motion.div>
        ))}
      </div>

    </div>
  );
};

export default About;
