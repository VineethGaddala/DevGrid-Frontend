import { Link } from "react-router-dom";

export default function HeroSection() {
  return (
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
  );
}