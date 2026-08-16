// import { useEffect, useState } from 'react';
import HeroSection from '../components/HeroSection';
import Header from '../components/Header';
import CourseCard from '../components/CourseCard';
// import { api } from '../services/api';

const courses = [
  {
    title: 'Advanced React Patterns',
    category: 'Frontend',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA-MfybuXrAX30oVru5v-aKN2llzo9KGTaTlP7tdOEEN_2iGRgfD0uZsdOViJQWbcowKYnKuocD4XIC2IEO4RmH_dGliYOkAkxxvYYDiUfCFPrbCoFLFz0if8nzNSWUypC3hedHKYbtG7m_xws7LGa3_P_Qp821D21FxLJWOaeXpjR6RUxOL-gaAPHNO-HmS8oV327I8Gm3F-PFDsftkjp7C2INMusvAb-60aByAaKxwepkd0HV0RqUfw',
    imageAlt: 'Advanced React Patterns',
    progress: 30,
    totalModules: 10,
    categoryColorClass: 'bg-primary-fixed text-on-primary-fixed-variant',
  },
  {
    title: 'Microservices Architecture',
    category: 'Backend',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCWKuMeOUB_pmV8DvCLfJ33CjYfG40ZrO8bRV4k_acqMhRo6GOj2FZeqklGMZeHSRJb00mGaQwzWaE3Jkqd1iJcRlFprPrpi1nuih6SEX9TZ35-OQ10ij8wM0Oqef5G6DVdtkMlzkHK7EbMU79-IqS9JOfmBQonGtS1t3kBbOplDhIGhx2CDfMwYe86qW4-buO0vIR2FOHUjITIxTDyz2knmDN3pxdQzfHndRATrz_lWQ-_7hodD5PZCA',
    imageAlt: 'Microservices Architecture',
    progress: 12,
    totalModules: 8,
    categoryColorClass: 'bg-secondary-container text-on-secondary-container',
  },
  {
    title: 'PostgreSQL Mastery',
    category: 'Database',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDHdDT_xGPeau5eQNYsCvrPB7pShAgihOpXrK-ncDYD_0A2wq31SVl7m-DMUSPx7_QcpX85FBkZVhBZ7tV4igOeng0mClxgd1mzobk3JBWyColAvCxqdX4HOBJUVeilHJ_J-XhWSvfUhdYe0K6RHiOl054LahG0EDeDGG7aoNoB3aP2MrZkV4JpaacAxWFpuK0UtPpH_pug-n1oOGM-neB0539V6zA4wyLBgVqlGtLgFQrrkgJbFyKxaQ',
    imageAlt: 'PostgreSQL Mastery',
    progress: 85,
    totalModules: 5,
    categoryColorClass: 'bg-tertiary-fixed text-on-tertiary-fixed',
  },
];

export default function Home() {
  // const [backendStatus, setBackendStatus] = useState('Connecting to backend...');

  // useEffect(() => {
  //   const fetchBackendStatus = async () => {
  //     try {
  //       console.log("fetching backend api /...")
  //       const response = await api.get('/');
  //       console.log(response);
  //       setBackendStatus(response.data.message);
  //     } catch (error) {
  //       console.error('Failed to fetch backend status:', error);
  //       setBackendStatus('Backend unavailable');
  //     }
  //   };

  //   void fetchBackendStatus();
  // }, []);

  return (
    <div className="bg-background text-on-surface font-body pt-14 pb-20 md:pb-0 antialiased min-h-screen">
      <Header pathname="/" />

      <main className="px-gutter-mobile pt-6 pb-6 space-y-section-gap max-w-container-max mx-auto">
        <HeroSection />

        <section className="space-y-4 px-2">
          <div className="flex items-center justify-between">
            <h2 className="text-headline-h2 text-heading-gray">Start Learning</h2>
            <a
              className="text-body-sm text-primary hover:underline font-semibold flex items-center gap-1"
              href="#"
            >
              View all <span className="material-symbols-outlined text-sm">chevron_right</span>
            </a>
          </div>

          <div className="flex overflow-x-auto gap-4 pb-4 no-scrollbar -mx-gutter-mobile px-gutter-mobile snap-x snap-mandatory">
            {courses.map((course) => (
              <CourseCard key={course.title} {...course} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}