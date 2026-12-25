export interface Guide {
  slug: string;
  title: string;
  summary: string;
  intro: string;
  sections: { h: string; p?: string[]; ul?: string[] }[];
}

const NOT_ADVICE = 'This guide is general information. It is not medical, dental, legal or insurance advice. Ask a licensed dentist about your own situation.';
export const guideNote = NOT_ADVICE;

export const guides: Guide[] = [
  {
    slug: 'how-to-choose-a-dentist',
    title: 'How to choose a dentist',
    summary: 'What to look at before you pick a practice: needs, location, ratings, cost and the first visit.',
    intro: 'Choosing a dentist is easier when you know what matters to you before you start comparing. These are the points most patients weigh.',
    sections: [
      { h: 'Start with what you need', p: ['Some people want routine checkups and cleanings. Others need a specific treatment, such as braces, a crown or an implant, or they are in pain today. Many practices offer a wide range of care, and some focus on one area. A general dentist handles most routine care and can refer you to a specialist when you need one.'] },
      { h: 'Check the practical details', p: ['Look at the location, parking and opening hours. If you work weekdays, evening or Saturday hours may decide it. Check whether the practice is taking new patients and how appointments are booked. Our listings show the address, phone number and opening hours, and it is worth a short call to confirm them.'] },
      { h: 'Read ratings in context', p: ['A rating means more when many reviews stand behind it. A 5.0 from a handful of reviews tells you less than a 4.8 from hundreds. Read a few recent reviews for patterns, such as comments about waiting times, how clearly the team explains treatment, and how the practice handles problems.'] },
      { h: 'Ask about payment and insurance', p: ['Practices differ in the insurance plans they accept. Ask before you book, and ask for a written estimate before any larger treatment. Our guide on insurance and Medi-Cal explains the basic differences.'] },
      { h: 'Check the license', p: ['In California, dentists must be licensed, and the Dental Board of California publishes a license lookup. It takes a minute and confirms the person treating you is licensed.'] },
      { h: 'Trust your first visit', p: ['Notice whether the team listens, answers your questions and explains your options without pressure. If you are unsure about a recommended treatment, you can ask for a second opinion.'] },
    ],
  },
  {
    slug: 'questions-to-ask-before-booking',
    title: 'Questions to ask before you book a dental appointment',
    summary: 'A checklist of questions for the first phone call, and what to ask before bigger treatment.',
    intro: 'A short call before you book saves time and avoids surprises. Have your insurance details and the reason for your visit ready, then use this list.',
    sections: [
      { h: 'On the first call', ul: [
        'Are you accepting new patients?',
        'Do you accept my insurance plan, or Medi-Cal (Denti-Cal)?',
        'What will the first visit include, and what will it cost me?',
        'How soon can I get an appointment?',
        'Do you offer evening or weekend hours?',
        'What is your cancellation policy?',
        'What do you do if I have a dental emergency outside opening hours?',
      ] },
      { h: 'If you are paying yourself', p: ['Ask whether the practice offers payment plans or a discount for paying at the time of treatment. Ask what is included in the price, and what could add to it.'] },
      { h: 'Before bigger treatment', ul: [
        'Can I have the treatment plan in writing, with an itemized estimate?',
        'Are there other options, and what are the pros and cons of each?',
        'How long will treatment take, and how many visits are needed?',
        'What part will my insurance cover, and can you check that before we start?',
        'Is it fine if I get a second opinion?',
      ] },
      { h: 'Keep a record', p: ['Write down the answers, the name of the person you spoke to and the date. If something differs later, you have a record to refer to.'] },
    ],
  },
  {
    slug: 'what-to-expect-emergency-dental-visit',
    title: 'What to expect at an emergency dental visit',
    summary: 'What counts as a dental emergency, what to do first, and how an urgent visit usually goes.',
    intro: 'Dental problems can feel urgent even when they are not dangerous. This guide explains what an urgent visit usually involves.',
    sections: [
      { h: 'When to go to the emergency room', p: ['If you have swelling of the face or neck, trouble breathing or swallowing, bleeding that does not stop, or an injury to the head or jaw, go to an emergency room or call 911. A dentist cannot safely manage these on their own.'] },
      { h: 'What often counts as a dental emergency', ul: [
        'Severe or lasting toothache',
        'A knocked out tooth',
        'A broken or cracked tooth with pain',
        'A lost filling or crown with pain',
        'A painful swelling in the gum',
      ] },
      { h: 'Before you arrive', p: ['Call the practice first and describe your symptoms. They can tell you whether they can see you today and what to bring. If a tooth has been knocked out, handle it by the crown (the part you chew with), not the root, and tell the practice right away, because time matters. Ask them how to store the tooth until you arrive.'] },
      { h: 'At the visit', p: ['The dentist will ask about your symptoms and your medical history, look at the area and often take an x-ray. The first goal is usually to relieve pain and deal with the immediate problem. That can mean a temporary filling, a repair or smoothing of a chipped tooth, or a referral for further treatment.'] },
      { h: 'After the visit', p: ['An emergency visit often fixes the urgent problem and leaves a longer term treatment for a follow up appointment. Ask what to expect over the next few days, what to avoid, and when to call back. If pain or swelling gets worse, contact the practice or seek urgent care.'] },
    ],
  },
  {
    slug: 'dental-insurance-vs-medi-cal',
    title: 'Dental insurance and Medi-Cal: the basic differences',
    summary: 'A plain English comparison of private dental plans, Medi-Cal Dental (Denti-Cal) and paying yourself.',
    intro: 'Dental coverage works differently from medical coverage, and plans vary a lot. This guide covers the basic differences so you know what to ask.',
    sections: [
      { h: 'Private dental insurance', p: ['These plans come from an employer or are bought directly. They usually have a network of dentists, a yearly limit on what the plan pays, and a deductible or a share of the cost that you pay. Going to a dentist outside the network can cost more. The details differ from plan to plan, so check your plan documents or call your insurer.'] },
      { h: 'Medi-Cal Dental (Denti-Cal)', p: ['Medi-Cal Dental is California’s public dental program for people who qualify. The state sets who is eligible and which services are covered, and those rules can change. Not every dental practice accepts Medi-Cal, so ask before you book. The state’s Medi-Cal Dental website has current information and a way to find participating dentists.'] },
      { h: 'No insurance', p: ['You can pay the practice directly. Ask for the price before treatment, and ask about payment plans. Community health centers and dental school clinics sometimes offer lower cost care. Availability varies, so call to check.'] },
      { h: 'What to ask any practice', ul: [
        'Which plans or programs do you accept?',
        'Will you check my coverage and give me an estimate before treatment?',
        'What will I pay out of pocket?',
        'Are there services you do not offer under my plan?',
      ] },
      { h: 'Why we do not list plans yet', p: ['We do not yet show which insurance each practice accepts, because we would rather show nothing than something out of date. Call the practice and ask.'] },
    ],
  },
];

export const guideBySlug = (slug: string) => guides.find((g) => g.slug === slug);
