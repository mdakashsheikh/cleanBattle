import type { ServiceIconName } from './ServiceIcon';

export type Language = 'bn' | 'en';

interface TextBlock {
    title: string;
    text: string;
}

interface Service extends TextBlock {
    icon: ServiceIconName;
    /** The full name of the service, for search engines. */
    seoName: string;
}

export interface LandingContent {
    metaTitle: string;
    metaDescription: string;
    nav: { services: string; signs: string; steps: string; faq: string; quote: string };
    otherLanguage: { label: string; href: string };
    hero: { title: [string, string]; text: string; primary: string; secondary: string; imageAlt: string };
    services: { title: string; text: string; main: Service[]; more: Service[] };
    compare: { title: string; text: string; points: string[]; before: string; after: string; slider: string };
    places: { title: string; items: (TextBlock & { icon: ServiceIconName })[] };
    signs: { title: string; text: string; items: TextBlock[] };
    steps: { title: string; items: TextBlock[] };
    faq: { title: string; items: TextBlock[] };
    form: {
        title: string;
        text: string;
        call: string;
        name: string;
        phone: string;
        phoneHint: string;
        zone: string;
        category: string;
        service: string;
        address: string;
        message: string;
        optional: string;
        choose: string;
        other: string;
        submit: string;
        sending: string;
        successTitle: string;
        successText: string;
        again: string;
        failed: string;
        tooMany: string;
        unavailable: string;
    };
    footer: string;
}

const bn: LandingContent = {
    metaTitle: 'ঢাকায় পানির ট্যাংক ও পাইপলাইন পরিষ্কার | CleanBattle',
    metaDescription: 'ঢাকায় বাসা, অফিস ও রেস্টুরেন্টের ওভারহেড পানির ট্যাংক ও পাইপলাইন পরিষ্কার করি। সাথে সোফা, কার্পেট আর পুরো বাসার ডিপ ক্লিনিং। ফর্ম পূরণ করে দাম জানুন।',
    nav: { services: 'সার্ভিস', signs: 'কখন দরকার', steps: 'যেভাবে কাজ হয়', faq: 'প্রশ্ন-উত্তর', quote: 'দাম জানুন' },
    otherLanguage: { label: 'English', href: '/en' },
    hero: {
        title: ['ট্যাংক পরিষ্কার,', 'তবেই পানি পরিষ্কার।'],
        text: 'ছাদের ট্যাংক থেকে রান্নাঘরের কল পর্যন্ত, পানি যে পথে আসে আমরা সেই পুরো পথ পরিষ্কার করি। সাথে সোফা, কার্পেট আর পুরো বাসার ডিপ ক্লিনিং।',
        primary: 'দাম জানুন',
        secondary: 'সার্ভিসগুলো দেখুন',
        imageAlt: 'ছাদের পানির ট্যাংক থেকে পাইপ হয়ে কলে পরিষ্কার পানি আসছে'
    },
    services: {
        title: 'আমরা যা পরিষ্কার করি',
        text: 'ঢাকার বাসা, অফিস, রেস্টুরেন্ট বা হাসপাতাল, যেখানেই দরকার।',
        main: [
            { icon: 'tank', seoName: 'পানির ট্যাংক পরিষ্কার', title: 'ওভারহেড ট্যাংক', text: 'ট্যাংকের তলার কাদা, দেয়ালের শ্যাওলা আর জমে থাকা ময়লা তুলে ভেতরটা ধুয়ে দিই।' },
            { icon: 'pipe', seoName: 'পানির পাইপলাইন পরিষ্কার', title: 'পানির পাইপলাইন', text: 'পাইপের ভেতরে জমা আয়রন আর ময়লা বের করি, যাতে পানি আবার ঠিকমতো চলে।' }
        ],
        more: [
            { icon: 'sofa', seoName: 'সোফা পরিষ্কার', title: 'সোফা', text: 'ধুলা, দাগ আর গন্ধ দূর করা' },
            { icon: 'carpet', seoName: 'কার্পেট পরিষ্কার', title: 'কার্পেট', text: 'আঁশের ভেতরের ময়লা তোলা' },
            { icon: 'home', seoName: 'বাসার ডিপ ক্লিনিং', title: 'পুরো বাসা', text: 'ঘরের কোণ থেকে ফ্যান পর্যন্ত ডিপ ক্লিনিং' },
            { icon: 'kitchen', seoName: 'রান্নাঘর পরিষ্কার', title: 'রান্নাঘর', text: 'হুড, চুলা আর টাইলসের তেল চিটচিটে ভাব' }
        ]
    },
    compare: {
        title: 'ঢাকনার নিচে কী জমে আছে?',
        text: 'বাইরে থেকে ট্যাংক দেখে ভেতরের অবস্থা বোঝা যায় না। হাতলটা টেনে পরিষ্কারের আগে আর পরের পার্থক্য দেখুন।',
        points: ['তলায় জমা কাদা', 'দেয়ালের শ্যাওলা', 'পানিতে ভাসা ময়লা'],
        before: 'আগে',
        after: 'পরে',
        slider: 'পরিষ্কারের আগের ও পরের ট্যাংক তুলনা করুন'
    },
    places: {
        title: 'যেখানে আমরা কাজ করি',
        items: [
            { icon: 'home', title: 'বাসা', text: 'ট্যাংক আর পাইপ থেকে সোফা ও রান্নাঘর' },
            { icon: 'office', title: 'অফিস', text: 'ট্যাংক, পাইপলাইন আর কার্পেট' },
            { icon: 'restaurant', title: 'রেস্টুরেন্ট', text: 'রান্নাঘরের তেল, ট্যাংক আর পাইপলাইন' },
            { icon: 'hospital', title: 'হাসপাতাল', text: 'পানির ট্যাংক আর পাইপলাইন' }
        ]
    },
    signs: {
        title: 'কখন বুঝবেন ট্যাংক বা পাইপ পরিষ্কার দরকার?',
        text: 'এর যেকোনো একটা মিললেই একবার দেখিয়ে নেওয়া ভালো।',
        items: [
            { title: 'পানিতে গন্ধ', text: 'কল ছাড়লেই ভ্যাপসা বা লোহার মতো গন্ধ আসে।' },
            { title: 'পানির রং ঘোলা', text: 'সকালে প্রথম পানি হলদে বা লালচে দেখায়।' },
            { title: 'তলানি জমে', text: 'বালতিতে পানি রাখলে নিচে কাদা বা বালি পড়ে।' },
            { title: 'পানির চাপ কম', text: 'ট্যাংক ভরা, তবু কলে পানি আসে ধীরে।' }
        ]
    },
    steps: {
        title: 'যেভাবে কাজ হয়',
        items: [
            { title: 'ফর্ম পূরণ করুন', text: 'কী পরিষ্কার করতে হবে আর কোন এলাকায়, জানিয়ে দিন।' },
            { title: 'আমরা ফোন করি', text: 'কাজটা বুঝে নিয়ে দাম আর সময় ঠিক করি।' },
            { title: 'এসে পরিষ্কার করি', text: 'ঠিক করা সময়ে গিয়ে কাজ শেষ করি।' }
        ]
    },
    faq: {
        title: 'যা জানতে চাইতে পারেন',
        items: [
            { title: 'খরচ কত পড়বে?', text: 'কাজের ধরন আর জায়গার ওপর দাম নির্ভর করে। ফর্ম পূরণ করলে আমরা ফোন করে দাম জানাই।' },
            { title: 'আপনারা কোন এলাকায় কাজ করেন?', text: 'আমরা ঢাকায় কাজ করি। ফর্মে আপনার এলাকা বেছে নিন, তালিকায় না থাকলে “অন্যান্য” দিন।' },
            { title: 'একসাথে কয়েকটা সার্ভিস নেওয়া যাবে?', text: 'যাবে। ফর্মে একটা সার্ভিস বেছে নিয়ে বাকিগুলো নিচের বার্তার ঘরে লিখে দিন।' },
            { title: 'কবে আসবেন?', text: 'ফোনে কথা বলে আপনার সাথে সময় ঠিক করি, তারপর সেই সময়ে আসি।' }
        ]
    },
    form: {
        title: 'দাম জানতে চান?',
        text: 'ফর্মটা পূরণ করুন। কাজের ধরন আর জায়গা জেনে আমরা ফোন করে দাম জানাব।',
        call: 'অথবা সরাসরি যোগাযোগ করুন',
        name: 'আপনার নাম',
        phone: 'ফোন নম্বর',
        phoneHint: 'যেমন 01XXXXXXXXX',
        zone: 'এলাকা',
        category: 'জায়গার ধরন',
        service: 'কোন সার্ভিস দরকার',
        address: 'ঠিকানা',
        message: 'আর কিছু জানাতে চান?',
        optional: 'ঐচ্ছিক',
        choose: 'বেছে নিন',
        other: 'অন্যান্য',
        submit: 'অনুরোধ পাঠান',
        sending: 'পাঠানো হচ্ছে...',
        successTitle: 'আপনার অনুরোধ পেয়েছি',
        successText: 'কাজের দাম আর সময় ঠিক করতে আমরা আপনাকে ফোন করব।',
        again: 'আরেকটি অনুরোধ পাঠান',
        failed: 'অনুরোধটি পাঠানো যায়নি। ফোন নম্বর ঠিক আছে কি না দেখে আবার চেষ্টা করুন।',
        tooMany: 'অনেকবার পাঠানো হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',
        unavailable: 'ফর্মটি এখন কাজ করছে না। একটু পর পেজটি আবার খুলুন।'
    },
    footer: 'ঢাকায় পানির ট্যাংক, পাইপলাইন ও বাসা পরিষ্কারের সার্ভিস'
};

const en: LandingContent = {
    metaTitle: 'Water Tank and Pipeline Cleaning in Dhaka | CleanBattle',
    metaDescription: 'We clean overhead water tanks and pipelines for homes, offices and restaurants in Dhaka, as well as sofas, carpets and entire homes. Fill in the form to get a price.',
    nav: { services: 'Services', signs: 'When to clean', steps: 'How it works', faq: 'Questions', quote: 'Get a price' },
    otherLanguage: { label: 'বাংলা', href: '/' },
    hero: {
        title: ['Clean water starts', 'with a clean tank.'],
        text: 'From the tank on your roof to the tap in your kitchen, we clean the whole path your water takes. We also clean sofas, carpets and entire homes.',
        primary: 'Get a price',
        secondary: 'See our services',
        imageAlt: 'Clean water running from a rooftop tank through a pipe to a tap'
    },
    services: {
        title: 'What we clean',
        text: 'For homes, offices, restaurants and hospitals in Dhaka.',
        main: [
            { icon: 'tank', seoName: 'Water tank cleaning', title: 'Overhead tanks', text: 'We remove the mud at the bottom, the algae on the walls and the dirt in between, then wash the inside.' },
            { icon: 'pipe', seoName: 'Water pipeline cleaning', title: 'Water pipelines', text: 'We clear out the iron and dirt that build up inside the pipes, so water flows properly again.' }
        ],
        more: [
            { icon: 'sofa', seoName: 'Sofa cleaning', title: 'Sofas', text: 'Dust, stains and smells removed' },
            { icon: 'carpet', seoName: 'Carpet cleaning', title: 'Carpets', text: 'Dirt lifted out of the fibres' },
            { icon: 'home', seoName: 'Home deep cleaning', title: 'Whole homes', text: 'Deep cleaning, from corners to fans' },
            { icon: 'kitchen', seoName: 'Kitchen cleaning', title: 'Kitchens', text: 'Grease off the hood, stove and tiles' }
        ]
    },
    compare: {
        title: 'What is under the lid?',
        text: 'You cannot tell the state of a tank from the outside. Drag the handle to compare a tank before and after cleaning.',
        points: ['Mud at the bottom', 'Algae on the walls', 'Dirt floating in the water'],
        before: 'Before',
        after: 'After',
        slider: 'Compare the tank before and after cleaning'
    },
    places: {
        title: 'Where we work',
        items: [
            { icon: 'home', title: 'Homes', text: 'From tanks and pipes to sofas and kitchens' },
            { icon: 'office', title: 'Offices', text: 'Tanks, pipelines and carpets' },
            { icon: 'restaurant', title: 'Restaurants', text: 'Kitchen grease, tanks and pipelines' },
            { icon: 'hospital', title: 'Hospitals', text: 'Water tanks and pipelines' }
        ]
    },
    signs: {
        title: 'How do you know it is time to clean?',
        text: 'If you notice any one of these, have your tank and pipes checked.',
        items: [
            { title: 'The water smells', text: 'A musty or metallic smell when you open the tap.' },
            { title: 'The water is cloudy', text: 'The first water in the morning looks yellow or reddish.' },
            { title: 'Dirt settles', text: 'Mud or sand collects at the bottom of a full bucket.' },
            { title: 'The flow is weak', text: 'The tank is full, but the tap still runs slowly.' }
        ]
    },
    steps: {
        title: 'How it works',
        items: [
            { title: 'Fill in the form', text: 'Tell us what needs cleaning and where you are.' },
            { title: 'We call you', text: 'We go over the job and agree on a price and a time.' },
            { title: 'We come and clean', text: 'We arrive at the agreed time and finish the job.' }
        ]
    },
    faq: {
        title: 'Questions you may have',
        items: [
            { title: 'How much does it cost?', text: 'It depends on the job and the place. Fill in the form and we will call you with a price.' },
            { title: 'Which areas do you cover?', text: 'We work in Dhaka. Choose your area in the form, or “Other” if it is not on the list.' },
            { title: 'Can I book several services together?', text: 'Yes. Choose one service in the form and write the others in the message box.' },
            { title: 'When will you come?', text: 'We agree on a time with you over the phone and come at that time.' }
        ]
    },
    form: {
        title: 'Want to know the price?',
        text: 'Fill in the form. Once we know the job and the place, we will call you with a price.',
        call: 'Or contact us directly',
        name: 'Your name',
        phone: 'Phone number',
        phoneHint: 'For example 01XXXXXXXXX',
        zone: 'Area',
        category: 'Type of place',
        service: 'Service you need',
        address: 'Address',
        message: 'Anything else we should know?',
        optional: 'optional',
        choose: 'Choose one',
        other: 'Other',
        submit: 'Send request',
        sending: 'Sending...',
        successTitle: 'We have your request',
        successText: 'We will call you to agree on the price and time.',
        again: 'Send another request',
        failed: 'Your request was not sent. Check your phone number and try again.',
        tooMany: 'Too many requests. Please try again in a few minutes.',
        unavailable: 'The form is not working right now. Please reload the page in a moment.'
    },
    footer: 'Water tank, pipeline and home cleaning in Dhaka'
};

export const landingContent: Record<Language, LandingContent> = { bn, en };
