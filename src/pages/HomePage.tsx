import { useMemo } from 'react';
import Header from '../components/Header';
import CourseCard from '../components/CourseCard';
import { getAccessToken, decodeToken } from '../utils/auth';
import { Link } from 'react-router-dom';
// import { api } from '../services/api';
import { courses } from '../data/HomeData';

export default function Home() {
  const userState = useMemo(() => {
    const token = getAccessToken();
    const decoded = decodeToken(token);
    return decoded?.state;
  }, []);

  return (
    <div className="bg-background text-on-surface font-body pt-14 pb-20 md:pb-0 antialiased min-h-screen">
      <Header pathname="/home" />

      <main className="px-gutter-mobile pt-6 pb-6 space-y-section-gap max-w-container-max mx-auto">
        
      {userState === 'NEW_USER' && (
        <section className="flex flex-col bg-surface items-center text-center space-y-6 pt-4 pb-8">
          <h1 className="text-headline-h2 text-heading-gray max-w-sm">
            Explore Interested IT Roles
          </h1>

          <p className="text-body text-body-gray max-w-md">
            Discover the perfect career path tailored to your skills and interests in the tech industry.
          </p>
          <Link to={"/roles"} className="bg-primary hover:bg-primary-container text-on-primary font-body text-body font-semibold py-3 px-8 rounded-lg shadow-sm transition-colors duration-200 active:scale-95 flex items-center gap-2" >
            Find your role
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </Link>
        </section>
      )}

      {userState === 'ROLE_CHOSEN' && (
      <>
        <section className="bg-surface-container-low rounded-xl p-8 flex flex-col items-center text-center space-y-4 border border-outline-variant">
            <span className="material-symbols-outlined text-5xl text-primary">celebration</span>
            <h2 className="text-headline-h2 text-heading-gray">
              You're All Set!
            </h2>
            <p className="text-body text-body-gray max-w-md">
              You've successfully chosen your role. Now it's time master the technologies. Let's look at the path ahead.
            </p>
            <Link to="/path" className="bg-primary hover:bg-primary/90 text-on-primary font-body text-body font-semibold py-3 px-8 rounded-full shadow-sm transition-colors duration-200 active:scale-95 flex items-center gap-2">
              Learning Path
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </section>
          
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
        </>
        )}

        {(userState === 'ONBOARDING_COMPLETED' ) && (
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
        )}
      </main>
    </div>
  );
}