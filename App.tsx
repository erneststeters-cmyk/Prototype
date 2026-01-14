
import React, { useState, useRef } from 'react';
import { SurveyStep, ReviewData } from './types';
import { StarRating } from './components/StarRating';
import { analyzeReviewSentiment } from './services/geminiService';

const BUSINESS_CONFIG = {
  name: "YOUR NAME",
  googleMapsUrl: "https://maps.google.com",
};

const MiniStarDisplay: React.FC<{ rating: number }> = ({ rating }) => {
  return (
    <div className="flex justify-center space-x-1 mb-4 opacity-80 scale-75">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`w-6 h-6 ${
            star <= rating ? 'text-yellow-400' : 'text-gray-200'
          } fill-current`}
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
};

const App: React.FC = () => {
  const [step, setStep] = useState<SurveyStep>(SurveyStep.RATING);
  const [logo, setLogo] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [reviewData, setReviewData] = useState<ReviewData>({
    rating: 0,
    text: '',
    isPositive: false
  });
  const [analyzing, setAnalyzing] = useState(false);

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRating = (rating: number) => {
    setReviewData(prev => ({ ...prev, rating }));
    if (rating >= 4) {
      setStep(SurveyStep.POSITIVE_ACTION);
    } else {
      setStep(SurveyStep.FEEDBACK);
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewData.text) return;
    setAnalyzing(true);
    await analyzeReviewSentiment(reviewData.text);
    setAnalyzing(false);
    setStep(SurveyStep.NEGATIVE_ACTION);
  };

  const openGoogleReview = () => {
    window.open(BUSINESS_CONFIG.googleMapsUrl, '_blank');
    setStep(SurveyStep.SUCCESS);
  };

  const getHeaderTitle = () => {
    if (step === SurveyStep.SUCCESS) return "Thank You!";
    if (step === SurveyStep.POSITIVE_ACTION) return "We're so glad!";
    if (reviewData.rating > 0 && reviewData.rating <= 3) return "We're sorry to hear that";
    return `How was your visit?`;
  };

  const isLowRating = reviewData.rating > 0 && reviewData.rating <= 3;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-50 to-white font-sans">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
        <div className="p-8">
          {/* Header & Logo Upload */}
          <div className="text-center mb-6">
            <div className="relative inline-block cursor-pointer group" onClick={() => fileInputRef.current?.click()}>
              {logo ? (
                <img 
                  src={logo} 
                  alt="Business Logo" 
                  className="w-20 h-20 rounded-2xl mx-auto mb-4 shadow-md object-cover border border-slate-100"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl mx-auto mb-4 bg-slate-50 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center group-hover:bg-slate-100 transition-colors">
                  <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                  </svg>
                  <span className="text-[8px] font-bold text-slate-400 mt-1 uppercase">Upload Logo</span>
                </div>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleLogoUpload} 
                className="hidden" 
                accept="image/*"
              />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight transition-all duration-300">
              {getHeaderTitle()}
            </h1>
            <p className="text-slate-500 mt-2 text-sm leading-relaxed">
              {step === SurveyStep.POSITIVE_ACTION 
                ? "Your support means the world to our local business."
                : isLowRating
                ? "Please help us understand how we can do better."
                : "Your feedback helps us serve you better every day."}
            </p>
          </div>

          {/* Mini Star Display */}
          {reviewData.rating > 0 && step !== SurveyStep.RATING && step !== SurveyStep.SUCCESS && (
            <MiniStarDisplay rating={reviewData.rating} />
          )}

          {/* Step: Initial Rating */}
          {step === SurveyStep.RATING && (
            <div className="animate-in fade-in zoom-in-95 duration-500">
              <StarRating onRate={handleRating} />
              <p className="text-center text-xs text-slate-400 mt-8 font-medium uppercase tracking-widest">
                Tap a star to start
              </p>
            </div>
          )}

          {/* Step: Detailed Feedback */}
          {step === SurveyStep.FEEDBACK && (
            <form onSubmit={handleSubmitFeedback} className="space-y-4 animate-in slide-in-from-bottom-4 duration-300">
              <label className="block text-sm font-medium text-slate-700">How can we improve?</label>
              <textarea
                autoFocus
                className="w-full p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none min-h-[120px] transition-all text-sm bg-white"
                placeholder="Please let us know what we could have done better..."
                value={reviewData.text}
                onChange={(e) => setReviewData(prev => ({ ...prev, text: e.target.value }))}
                required
              />
              <button
                type="submit"
                disabled={analyzing}
                className="w-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold py-4 rounded-xl transition-all flex justify-center items-center shadow-sm disabled:opacity-70"
              >
                {analyzing ? "Sending..." : "Submit Privately"}
              </button>
            </form>
          )}

          {/* Step: Positive Filter */}
          {step === SurveyStep.POSITIVE_ACTION && (
            <div className="space-y-6 animate-in zoom-in-95 duration-300">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center shadow-sm">
                <div className="text-4xl mb-3">🚀</div>
                <h3 className="font-bold text-slate-800 text-lg">Help us grow on Google</h3>
                <p className="text-sm text-slate-500 mt-2">
                  Positive reviews help other customers find us. It only takes 30 seconds!
                </p>
              </div>
              
              <div className="space-y-3">
                <button
                  onClick={openGoogleReview}
                  className="w-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold py-5 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-sm group"
                >
                  <svg className="w-6 h-6 text-yellow-400 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12.545 11.033v4.309h6.205c-.538 2.447-2.775 4.309-6.205 4.309-3.714 0-6.727-3.013-6.727-6.727s3.013-6.727 6.727-6.727c1.614 0 3.086.568 4.246 1.508l3.051-3.051C17.753 2.949 15.315 2 12.545 2 6.721 2 2 6.721 2 12.545s4.721 10.545 10.545 10.545c5.789 0 10.545-4.756 10.545-10.545 0-.662-.075-1.304-.216-1.92h-10.329z"/>
                  </svg>
                  Write Review on Google
                </button>
                <button 
                  onClick={() => setStep(SurveyStep.SUCCESS)}
                  className="w-full py-3 text-slate-400 text-sm hover:text-slate-600 transition-colors"
                >
                  Maybe later
                </button>
              </div>
            </div>
          )}

          {/* Step: Negative Action */}
          {step === SurveyStep.NEGATIVE_ACTION && (
            <div className="text-center space-y-4 animate-in fade-in duration-500">
              <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto border border-slate-100">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed font-medium">
                Thank you for your honesty. Your comments have been shared with our management team to ensure we improve your next experience.
              </p>
              <button
                onClick={() => setStep(SurveyStep.SUCCESS)}
                className="w-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold py-4 rounded-xl transition-all shadow-sm"
              >
                Close
              </button>
            </div>
          )}

          {/* Step: Success */}
          {step === SurveyStep.SUCCESS && (
            <div className="text-center space-y-6 animate-in zoom-in duration-300">
              <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto border border-green-100">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800">All Set!</h2>
                <p className="text-slate-500 mt-2 text-sm px-4">
                  We've recorded your visit. Have a wonderful day and we hope to see you again soon at {BUSINESS_CONFIG.name}.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => {
                    setStep(SurveyStep.RATING);
                    setReviewData({ rating: 0, text: '', isPositive: false });
                  }}
                  className="text-indigo-600 font-semibold hover:text-indigo-800 text-sm"
                >
                  Submit another response
                </button>
                {logo && (
                   <button
                    onClick={() => setLogo(null)}
                    className="text-slate-400 hover:text-slate-600 text-[10px] uppercase font-bold tracking-widest"
                  >
                    Change Logo
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
        
        {/* Footer info */}
        <div className="bg-slate-50 px-8 py-5 border-t border-slate-100 flex items-center justify-center gap-2">
          <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">
            YOUR NAME
          </p>
          <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
        </div>
      </div>
    </div>
  );
};

export default App;
