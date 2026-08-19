import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import Header from '../components/Header'; 

const ResourcePage: React.FC = () => {
    const { technology: topic } = useParams<{ technology: string }>();
    const [isFullScreen, setIsFullScreen] = useState(false);
    
    // Capitalize the topic for display, e.g., "html-basics" -> "HTML Basics"
    const pageTitle = topic
        ? topic.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
        : 'Resource';

    return (
        <div className="bg-background text-on-background min-h-screen flex flex-col font-body">
            <Header pathname="/resources" />

            <main className="flex-1 max-w-container-max mx-auto w-full px-gutter-mobile md:px-gutter-desktop py-8 pb-32 md:pb-8">
                <div className="flex justify-between items-center mb-6 mt-8">
                    <h1 className="font-headline-h2 text-headline-h2 text-heading-gray">{pageTitle}</h1>
                    <button 
                        onClick={() => setIsFullScreen(!isFullScreen)}
                        className="hidden md:flex items-center gap-2 px-4 py-2 rounded-input border border-outline-variant text-on-surface-variant font-body-sm font-semibold hover:bg-surface-container-low transition-colors active:scale-95 duration-150"
                    >
                        <span className="material-symbols-outlined text-lg">
                            {isFullScreen ? 'fullscreen_exit' : 'fullscreen'}
                        </span>
                        {isFullScreen ? 'Exit Fullscreen' : 'Fullscreen'}
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                {/* Video & Controls Section */}
                <section className={`flex flex-col gap-6 transition-all duration-300 ${isFullScreen ? 'md:col-span-11' : 'md:col-span-9'}`}>
                    <div className="w-full aspect-video bg-surface-container-low rounded-card border border-outline-variant shadow-sm flex items-center justify-center relative overflow-hidden group cursor-pointer">
                        <div
                            className="absolute inset-0 bg-cover bg-center w-full h-full opacity-60"
                            style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDq0s8Aqx73HhrI-pAvj-WYHkxHsfHXb49mNunB3GguDlF_hr6SL1yCXWdh5CY-fBZelmRuN66ZjnT2Lbg3iZgDMcXMBD8-Fn4Fq4F-Y5KCOOPcKIIBz8-pVM7EZiayvoHwx4qz_J1Viq-0arcNNgKLG2kiFnHJQk73gSa2CBzoY8JpBOonJ4xnxEix3D251Kaaf9ykAO4oQ-am7oSbKc2UNg7H6mKtOkCbhew2wt8Q-Umx-FYsoy-k1jnyk_CBy93MTODa-G0M-W0G4bU')" }}
                            aria-label="A clean, modern coding tutorial placeholder graphic showing abstract HTML syntax on a dark slate background."
                        ></div>
                        <div className="relative z-10 w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/30 group-hover:bg-primary transition-colors duration-300">
                            <span className="material-symbols-outlined text-white text-4xl icon-fill">
                                play_arrow
                            </span>
                        </div>
                        {/* Mock progress bar */}
                        <div className="absolute bottom-0 left-0 w-full h-1 bg-surface-variant">
                            <div className="h-full bg-primary w-1/3"></div>
                        </div>
                    </div>
                    <div className="flex justify-between items-center mt-2">
                        <button className="px-6 py-2 rounded-input border border-primary text-primary font-body-sm font-semibold hover:bg-primary/10 transition-colors active:scale-95 duration-150">
                            Previous
                        </button>
                        <button className="px-6 py-2 rounded-input bg-primary text-on-primary font-body-sm font-semibold hover:bg-primary-container transition-colors shadow-sm active:scale-95 duration-150">
                            Test
                        </button>
                    </div>
                </section>

                {/* AI Assistant Section */}
                <section className={`flex flex-col bg-surface-container-lowest border border-outline-variant rounded-card shadow-sm overflow-hidden transition-all duration-300 ${isFullScreen ? 'hidden' : 'md:col-span-3 h-[60vh] min-h-[500px]'}`}>
                    <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-low flex items-center gap-3">
                        <span className="material-symbols-outlined text-primary">smart_toy</span>
                        <h3 className="font-headline-h3 text-headline-h3 text-heading-gray">Ask your doubts</h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
                        {/* User Message */}
                        <div className="flex gap-4 items-start self-end max-w-[80%]">
                            <div className="bg-primary text-on-primary px-4 py-3 rounded-2xl rounded-tr-none text-body-sm shadow-sm">
                                Why do we use the main tag?
                            </div>
                        </div>
                        {/* AI Message Placeholder */}
                        <div className="flex gap-4 items-start max-w-[80%]">
                            <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center shrink-0">
                                <span className="material-symbols-outlined text-primary text-sm">smart_toy</span>
                            </div>
                            {/* AI response would go here */}
                        </div>
                    </div>
                    <div className="p-4 border-t border-outline-variant bg-surface">
                        <div className="relative flex items-center">
                            <input
                                className="w-full pl-4 pr-12 py-3 rounded-input border border-outline-variant bg-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-body-sm font-body text-on-surface"
                                placeholder="Type your doubt here..."
                                type="text"
                            />
                            <button className="absolute right-2 p-2 text-primary hover:bg-surface-container-low rounded-lg transition-colors flex items-center justify-center">
                                <span className="material-symbols-outlined icon-fill">send</span>
                            </button>
                        </div>
                    </div>
                </section>
                </div>
            </main>
        </div>
    );
};

export default ResourcePage;
