export const AI_Assistant: React.FC = () => (
  <section className="flex min-h-[500px] flex-col items-center justify-center overflow-hidden rounded-card border border-outline-variant bg-surface-container-lowest p-8 text-center shadow-sm md:col-span-3">
    {/* <div className="grid h-16 w-16 place-items-center rounded-2xl bg-primary-fixed text-primary">
      <span className="material-symbols-outlined text-3xl">smart_toy</span>
    </div> */}
    <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-primary">DevGrid AI</p>
    <h3 className="mt-2 text-2xl font-bold text-heading-gray">AI assistant is coming soon</h3>
    <p className="mt-3 max-w-md text-sm leading-6 text-body-gray">
      Soon, you’ll be able to ask questions and get learning support without leaving your lesson.
    </p>
  </section>
);

export default AI_Assistant;
