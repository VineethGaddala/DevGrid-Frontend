import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import AI_Assistant from '../components/AI_Assistant';
import apiClient, { decodeToken, getAccessToken } from '../utils/auth';
import { isAxiosError } from 'axios';
import { notifyProgressUpdated } from '../utils/progressSync';

interface ResourceType {
    url: string;
    title: "primary" | "secondary";
    type: "VIDEO" | "ARTICLE" | "DOCUMENTATION";
}

interface Technology {
    icon: string;
    name: string;
    order: number;
    resources: ResourceType[];
}

const getYouTubeEmbedUrl = (url: string | null): string | null => {
    if (!url) return null;

    let videoId: string | null = null;
    try {
        const urlObj = new URL(url);
        if (urlObj.hostname === 'youtu.be') {
            videoId = urlObj.pathname.slice(1);
        } else if (urlObj.hostname.includes('youtube.com')) {
            videoId = urlObj.searchParams.get('v');
        }
    } catch (e) {
        // If it's not a full URL, it might just be the video ID.
        // This is a simple check; more robust parsing might be needed if formats vary. test
        if (url.length === 11 && !url.includes('/')) videoId = url;
        console.log(e);
    }

    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
};

const ResourcePage: React.FC = () => {
    const { role, technology: topic } = useParams<{ role: string; technology: string }>();
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTechName, setActiveTechName] = useState<string | null>(null);
    const navigate = useNavigate();
    
    const user = useMemo(() => {
        const token = getAccessToken();
        return decodeToken(token);
    }, []); // Decode token only on initial render

    useEffect(() => {
        if (role && topic) {
            console.log(decodeURIComponent(role).replace(/-/g, ' '), decodeURIComponent(topic).replace(/-/g, ' '))
            apiClient.get(`/paths/title/${user?.techRole}`)
                .then(response => {
                    // The backend returns the raw Path model, so technologies live under
                    // technologiesJson.technologies (an object wrapper), not directly on technologiesJson.
                    const technologies: Technology[] = response.data?.technologiesJson ?? [];
                    const decodedTopic = decodeURIComponent(topic).replace(/-/g, ' ');
                    const techData = technologies.find(t => t.name.toLowerCase() === decodedTopic.toLowerCase());

                    // Store the canonical technology name so progress updates match the backend.
                    setActiveTechName(techData?.name ?? null);

                    const primaryVideo = techData?.resources?.find((r: ResourceType) => r.type === 'VIDEO' && r.title === 'primary');
                    const embedUrl = getYouTubeEmbedUrl(primaryVideo?.url || null);
                    setVideoUrl(embedUrl);
                })
                .catch(err => setError(isAxiosError(err) ? err.message : 'Failed to load resource.'))
                .finally(() => setIsLoading(false));
        }
    }, [role, topic, user?.techRole]);

    const handleNextClick = async () => {
        // Use the canonical technology name (from the master path) so it matches
        // the stored UserTechnologyProgress.technologyName on the backend.
        const technologyName = activeTechName ?? decodeURIComponent(topic ?? '').replace(/-/g, ' ');
        if (!technologyName) return;

        try {
            const { data } = await apiClient.post<{
                updated: boolean;
                completedTechnology?: string;
                nextTechnology?: string | null;
            }>('/users/progress', { technologyName });
            if (data.updated) {
                notifyProgressUpdated(
                    data.completedTechnology ?? technologyName,
                    data.nextTechnology ?? null,
                );
            }
            navigate('/path');
        } catch (err) {
            const message = isAxiosError(err) ? err.message : 'Could not update progress.';
            setError(message);
        }
    };

    const handlePreviosClick = async()=>{
        navigate('/path');
    }

    // Capitalize the topic for display, e.g., "html-basics" -> "HTML Basics"
    const pageTitle = topic
        ? topic.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
        : 'Resource';

    return (
        <div className="bg-background text-on-background min-h-screen flex flex-col font-body">
            <Header />

            <main className="flex-1   w-full px-gutter-mobile md:px-gutter-desktop py-8 pb-32 md:pb-8">
                <div className="flex justify-between items-center mb-6 mt-8">
                    <h1 className="font-headline-h2 text-headline-h2 text-heading-gray">{pageTitle.toUpperCase()}</h1>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                {/* Video & Controls Section */}
                <section className="flex flex-col gap-6 transition-all duration-300 md:col-span-9"> 
                    <div>
                        {isLoading ? (
                            <div className="w-full aspect-video bg-surface-container-low rounded-card border border-outline-variant shadow-sm flex items-center justify-center">
                                <p>Loading video...</p>
                            </div>
                        ) : error ? (
                            <div className="w-full aspect-video bg-error-container text-on-error-container rounded-card border border-error shadow-sm flex items-center justify-center">
                                <p>{error}</p>
                            </div>
                        ) : videoUrl ? (
                            <iframe
                            className="w-full h-full aspect-video bg-surface-container-low rounded-card border border-outline-variant shadow-sm flex items-center justify-center relative overflow-hidden group cursor-pointer"
                            width="560" 
                            height="315" 
                            src={videoUrl}
                            title="YouTube video player" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share">
                            </iframe>
                        ) : (
                            <div className="w-full aspect-video bg-surface-container-low rounded-card border border-outline-variant shadow-sm flex items-center justify-center">
                                <p>No primary video found for this topic.</p>
                            </div>
                        )}
                    </div>
                    <div className="flex justify-between items-center mt-2">
                        <button 
                        
                        onClick={handlePreviosClick}
                        className="px-6 py-2 rounded-input border border-primary text-primary font-body-sm font-semibold hover:bg-primary/10 transition-colors active:scale-95 duration-150">
                            Previous
                        </button>
                        <button 
                            onClick={handleNextClick}
                            className="px-6 py-2 rounded-input bg-primary text-on-primary font-body-sm font-semibold hover:bg-primary-container transition-colors shadow-sm active:scale-95 duration-150"
                        >
                            Next
                        </button>
                    </div>
                </section>

                {/* AI Assistant Section */}
                <AI_Assistant />
                </div>
            </main>
        </div>
    );
};

export default ResourcePage;
