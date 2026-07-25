import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ClipboardList, Send, Sparkles } from 'lucide-react';
import { message } from 'antd';

// Yup validation schema split per step
const validationSchema = yup.object({
  fullName: yup.string().required('Full name is required.').min(3, 'Name is too short.'),
  email: yup.string().required('Email is required.').email('Provide a valid email.'),
  whatsapp: yup.string().required('WhatsApp number is required.').min(8, 'Phone format is too short.'),
  instagram: yup.string().required('Instagram handle is required.').min(2, 'Provide handle starting with @ or username.'),
  ageGroup: yup.string().required('Age group is required.'),
  occupation: yup.string().required('Occupation is required.'),
  city: yup.string().required('Current city is required.'),
  foodPreference: yup.string().default('None'),
  allergies: yup.string().default('None'),
  motivation: yup.string().required('Please elaborate on your motivation.').min(20, 'Please write at least 20 characters.')
});

const Apply = () => {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [apiLoading, setApiLoading] = useState(false);

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
    getValues
  } = useForm({
    resolver: yupResolver(validationSchema),
    mode: 'onTouched'
  });

  const nextStep = async () => {
    let fieldsToValidate = [];
    if (step === 1) {
      fieldsToValidate = ['fullName', 'email', 'whatsapp', 'instagram'];
    } else if (step === 2) {
      fieldsToValidate = ['ageGroup', 'occupation', 'city'];
    }

    const isValid = await trigger(fieldsToValidate);
    if (isValid) {
      setStep((prev) => prev + 1);
    }
  };

  const prevStep = () => {
    setStep((prev) => prev - 1);
  };

  const onSubmit = async (data) => {
    setApiLoading(true);
    try {
      const response = await api.post('/applications', data);
      message.success('Application submitted to the registry.');
      setSubmitted(true);
    } catch (err) {
      message.error(err.response?.data?.error || 'Failed to submit application. Email might be already active.');
    } finally {
      setApiLoading(false);
    }
  };

  return (
    <div className="bg-luxury-black min-h-[90vh] py-20 px-6 lg:px-8 flex items-center justify-center relative">
      <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-luxury-gold/5 blur-[90px] pointer-events-none"></div>

      <div className="w-full max-w-2xl">
        
        {/* Render Submitted Screen */}
        {submitted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glassmorphism p-8 md:p-12 rounded-lg border border-luxury-gold/30 text-center space-y-6"
          >
            <div className="w-16 h-16 rounded-full bg-luxury-gold/10 border border-luxury-gold flex items-center justify-center mx-auto shadow-lg">
              <Check className="text-luxury-gold" size={28} />
            </div>
            <h2 className="text-3xl font-playfair font-semibold">Registered in the Records</h2>
            <p className="text-luxury-muted text-sm leading-relaxed max-w-md mx-auto">
              Thank you for submitting your application to P&A Table. Your profile has been locked in the registry. 
              Our concierge team evaluates profiles carefully before each dinner chapter.
            </p>
            <div className="text-xs text-luxury-gold tracking-[0.2em] font-medium pt-2">
              IF SELECTED, AN INVITATION KEY WILL BE SENT VIA EMAIL.
            </div>
          </motion.div>
        ) : (
          <div className="space-y-8">
            
            {/* Header */}
            <div className="text-center space-y-3">
              <span className="text-luxury-gold text-xs uppercase tracking-[0.3em] font-semibold flex items-center justify-center space-x-1">
                <Sparkles size={12} className="mr-1" />
                Registry Submission
              </span>
              <h1 className="text-3xl sm:text-4xl font-bold font-playfair">Supper Club Access Application</h1>
              <p className="text-luxury-muted text-xs tracking-wide">Enter details for credential verification.</p>
            </div>

            {/* Stepper Progress bar */}
            <div className="flex items-center justify-between text-xs font-semibold tracking-widest text-luxury-muted max-w-sm mx-auto">
              <span className={step >= 1 ? 'text-luxury-gold' : ''}>01 CONTACT</span>
              <div className={`h-[1px] flex-grow mx-4 ${step >= 2 ? 'bg-luxury-gold' : 'bg-white/10'}`}></div>
              <span className={step >= 2 ? 'text-luxury-gold' : ''}>02 IDENTITY</span>
              <div className={`h-[1px] flex-grow mx-4 ${step >= 3 ? 'bg-luxury-gold' : 'bg-white/10'}`}></div>
              <span className={step >= 3 ? 'text-luxury-gold' : ''}>03 MOTIVATION</span>
            </div>

            {/* Form Box */}
            <form onSubmit={handleSubmit(onSubmit)} className="glassmorphism p-8 rounded-lg border border-white/5 space-y-6">
              
              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-4"
                  >
                    <h3 className="text-base font-semibold tracking-wider text-white border-b border-white/5 pb-2">Step 1: Contact Dossier</h3>
                    
                    {/* Full Name */}
                    <div className="flex flex-col space-y-1">
                      <label className="text-xs uppercase tracking-wider text-luxury-muted font-medium">Full Name</label>
                      <input
                        type="text"
                        {...register('fullName')}
                        placeholder="Johnathan Doe"
                        className="bg-luxury-charcoal/80 border border-white/15 text-white rounded px-4 py-2.5 text-sm focus:outline-none focus:border-luxury-gold transition-colors"
                      />
                      {errors.fullName && <span className="text-red-400 text-[10px] uppercase font-bold tracking-wider">{errors.fullName.message}</span>}
                    </div>

                    {/* Email */}
                    <div className="flex flex-col space-y-1">
                      <label className="text-xs uppercase tracking-wider text-luxury-muted font-medium">Email Address</label>
                      <input
                        type="email"
                        {...register('email')}
                        placeholder="john@example.com"
                        className="bg-luxury-charcoal/80 border border-white/15 text-white rounded px-4 py-2.5 text-sm focus:outline-none focus:border-luxury-gold transition-colors"
                      />
                      {errors.email && <span className="text-red-400 text-[10px] uppercase font-bold tracking-wider">{errors.email.message}</span>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* WhatsApp */}
                      <div className="flex flex-col space-y-1">
                        <label className="text-xs uppercase tracking-wider text-luxury-muted font-medium">WhatsApp Phone</label>
                        <input
                          type="text"
                          {...register('whatsapp')}
                          placeholder="+1 555 0199"
                          className="bg-luxury-charcoal/80 border border-white/15 text-white rounded px-4 py-2.5 text-sm focus:outline-none focus:border-luxury-gold transition-colors"
                        />
                        {errors.whatsapp && <span className="text-red-400 text-[10px] uppercase font-bold tracking-wider">{errors.whatsapp.message}</span>}
                      </div>

                      {/* Instagram */}
                      <div className="flex flex-col space-y-1">
                        <label className="text-xs uppercase tracking-wider text-luxury-muted font-medium">Instagram Handle</label>
                        <input
                          type="text"
                          {...register('instagram')}
                          placeholder="@username"
                          className="bg-luxury-charcoal/80 border border-white/15 text-white rounded px-4 py-2.5 text-sm focus:outline-none focus:border-luxury-gold transition-colors"
                        />
                        {errors.instagram && <span className="text-red-400 text-[10px] uppercase font-bold tracking-wider">{errors.instagram.message}</span>}
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-4"
                  >
                    <h3 className="text-base font-semibold tracking-wider text-white border-b border-white/5 pb-2">Step 2: Social Identity</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Age Group */}
                      <div className="flex flex-col space-y-1">
                        <label className="text-xs uppercase tracking-wider text-luxury-muted font-medium">Age Group</label>
                        <select
                          {...register('ageGroup')}
                          className="bg-luxury-charcoal/80 border border-white/15 text-white rounded px-4 py-2.5 text-sm focus:outline-none focus:border-luxury-gold transition-colors"
                        >
                          <option value="">Select Age Bounded</option>
                          <option value="21-29">21–29 Years</option>
                          <option value="30-39">30–39 Years</option>
                          <option value="40-49">40–49 Years</option>
                          <option value="50+">50+ Years</option>
                        </select>
                        {errors.ageGroup && <span className="text-red-400 text-[10px] uppercase font-bold tracking-wider">{errors.ageGroup.message}</span>}
                      </div>

                      {/* Occupation */}
                      <div className="flex flex-col space-y-1">
                        <label className="text-xs uppercase tracking-wider text-luxury-muted font-medium">Occupation / Calling</label>
                        <input
                          type="text"
                          {...register('occupation')}
                          placeholder="Art Curator / Designer"
                          className="bg-luxury-charcoal/80 border border-white/15 text-white rounded px-4 py-2.5 text-sm focus:outline-none focus:border-luxury-gold transition-colors"
                        />
                        {errors.occupation && <span className="text-red-400 text-[10px] uppercase font-bold tracking-wider">{errors.occupation.message}</span>}
                      </div>
                    </div>

                    {/* City */}
                    <div className="flex flex-col space-y-1">
                      <label className="text-xs uppercase tracking-wider text-luxury-muted font-medium">City of Residence</label>
                      <input
                        type="text"
                        {...register('city')}
                        placeholder="New York"
                        className="bg-luxury-charcoal/80 border border-white/15 text-white rounded px-4 py-2.5 text-sm focus:outline-none focus:border-luxury-gold transition-colors"
                      />
                      {errors.city && <span className="text-red-400 text-[10px] uppercase font-bold tracking-wider">{errors.city.message}</span>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Diet preference */}
                      <div className="flex flex-col space-y-1">
                        <label className="text-xs uppercase tracking-wider text-luxury-muted font-medium">Gastronomic Preference</label>
                        <select
                          {...register('foodPreference')}
                          className="bg-luxury-charcoal/80 border border-white/15 text-white rounded px-4 py-2.5 text-sm focus:outline-none focus:border-luxury-gold transition-colors"
                        >
                          <option value="None">No specific preference</option>
                          <option value="Vegetarian">Vegetarian</option>
                          <option value="Vegan">Vegan</option>
                          <option value="Pescatarian">Pescatarian</option>
                          <option value="Halal">Halal</option>
                          <option value="Gluten-Free">Gluten-Free</option>
                        </select>
                      </div>

                      {/* Allergies */}
                      <div className="flex flex-col space-y-1">
                        <label className="text-xs uppercase tracking-wider text-luxury-muted font-medium">Allergies / Restrictions</label>
                        <input
                          type="text"
                          {...register('allergies')}
                          placeholder="e.g. Nuts, Shellfish (or None)"
                          className="bg-luxury-charcoal/80 border border-white/15 text-white rounded px-4 py-2.5 text-sm focus:outline-none focus:border-luxury-gold transition-colors"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-4"
                  >
                    <h3 className="text-base font-semibold tracking-wider text-white border-b border-white/5 pb-2">Step 3: Motivation Dossier</h3>
                    
                    {/* Motivation Statement */}
                    <div className="flex flex-col space-y-1">
                      <label className="text-xs uppercase tracking-wider text-luxury-muted font-medium leading-relaxed">
                        Why do you wish to join the P&A Table?
                      </label>
                      <textarea
                        rows={6}
                        {...register('motivation')}
                        placeholder="Elaborate on how your background, creative pursuits, or culinary interests will enrich the group synergy of ten dining guests..."
                        className="bg-luxury-charcoal/80 border border-white/15 text-white rounded px-4 py-2.5 text-sm focus:outline-none focus:border-luxury-gold transition-colors resize-none leading-relaxed"
                      ></textarea>
                      {errors.motivation && <span className="text-red-400 text-[10px] uppercase font-bold tracking-wider">{errors.motivation.message}</span>}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Navigation buttons inside the form */}
              <div className="flex justify-between items-center pt-4 border-t border-white/5">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={prevStep}
                    className="px-6 py-2.5 border border-white/10 rounded text-xs uppercase tracking-widest text-white/70 hover:bg-white/5 cursor-pointer transition-colors"
                  >
                    Back
                  </button>
                ) : (
                  <div></div> // Spacer
                )}

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={nextStep}
                    className="px-6 py-2.5 bg-luxury-gold text-luxury-black rounded text-xs uppercase tracking-widest font-semibold hover:bg-luxury-gold-hover hover-gold-glow cursor-pointer transition-all"
                  >
                    Continue
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={apiLoading}
                    className="px-6 py-2.5 bg-luxury-gold text-luxury-black rounded text-xs uppercase tracking-widest font-semibold hover:bg-luxury-gold-hover hover-gold-glow cursor-pointer transition-all flex items-center space-x-2 disabled:opacity-50"
                  >
                    <Send size={12} />
                    <span>{apiLoading ? 'Registering...' : 'Submit Credentials'}</span>
                  </button>
                )}
              </div>

            </form>
          </div>
        )}

      </div>
    </div>
  );
};

export default Apply;
