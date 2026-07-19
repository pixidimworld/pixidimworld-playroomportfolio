import { useState } from 'react';

export default function AccordionList({ sections }) {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <div className="accordion-list">
      {sections.map((section, index) => {
        const isOpen = openIndex === index;
        return (
          <section key={section.title} className={`accordion-item${isOpen ? ' accordion-item--open' : ''}`}>
            <h3>
              <button type="button" aria-expanded={isOpen} onClick={() => setOpenIndex(isOpen ? null : index)}>
                <span>{section.title}</span>
                <span aria-hidden="true">+</span>
              </button>
            </h3>
            <div className="accordion-item__body" aria-hidden={!isOpen}>
              <p>{section.content}</p>
            </div>
          </section>
        );
      })}
    </div>
  );
}