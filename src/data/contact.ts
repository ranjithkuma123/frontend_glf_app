/**
 * Verified Contact Us details for Give Laurels Foundation of India.
 * Preserves exact supplied office addresses, phone numbers, WhatsApp URL,
 * email address, and Google Maps coordinates/embed URL without alteration.
 */

export interface ContactOfficeItem {
  id: 'administrative-office' | 'registered-office';
  heading: string;
  address: string;
  iconKey: 'building' | 'pin';
  accent: 'violet' | 'blue';
}

export interface ContactPhoneItem {
  display: string;
  telHref: string;
}

export const CONTACT_US_COPY = {
  heading: 'Contact Us',
  subtitle:
    "We're here to help! Get in touch with Give Laurels Foundation of India for collaborations, partnerships, programs, or general inquiries.",
  phoneHeading: 'Phone',
  whatsappLabel: 'Chat on WhatsApp',
  whatsappUrl: 'https://wa.me/919347813942',
  emailHeading: 'Email',
  emailAddress: 'info@givelaurelsfoundation.com',
  emailHref: 'mailto:info@givelaurelsfoundation.com',
  emailButtonLabel: 'Send Email',
  mapHeading: 'Location Map',
  directionsLabel: 'Get Directions',
  directionsUrl: 'https://maps.google.com/?q=17.441746,78.373897',
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3806.375220258812!2d78.37389787516615!3d17.441746083454696!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMTfCsDI2JzMwLjMiTiA3OMKwMjInMzUuMyJF!5e0!3m2!1sen!2sin!4v1783144851049!5m2!1sen!2sin',
  formHeading: 'Send Us a Message',
  formSubtitle:
    'Have a question, proposal or want to collaborate? Fill out the form below.',
  submitButtonLabel: 'Send Message',
} as const;

export const CONTACT_OFFICES: readonly ContactOfficeItem[] = [
  {
    id: 'administrative-office',
    heading: 'Administrative Office',
    address:
      '#306, 3RD FLOOR SPACE TREE, UNITON I HUB, HUDA TECHNO ENCLAVE, BESIDE RAIDURG METRO STATION, HI TECH CITY, MADHAPUR, HYDERABAD- 500 081',
    iconKey: 'building',
    accent: 'violet',
  },
  {
    id: 'registered-office',
    heading: 'Registered Office',
    address:
      'H NO 8-369/2/4, M N REDDY NAGAR, CHINTAL, HMT TOWNSHIP, TIRUMALAGIRI, HYDERABAD - 500054, TELANGANA',
    iconKey: 'pin',
    accent: 'blue',
  },
] as const;

export const CONTACT_PHONES: readonly ContactPhoneItem[] = [
  {
    display: '+91 9347813942',
    telHref: 'tel:+919347813942',
  },
  {
    display: '+91 9347813943',
    telHref: 'tel:+919347813943',
  },
] as const;
