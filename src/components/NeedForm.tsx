'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { X, File as FileIcon, Camera, Mic, Video, Paperclip } from 'lucide-react';
import { toast } from 'react-toastify';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageProvider';
import Image from 'next/image';
import { getExampleNumber } from 'libphonenumber-js';
import examples from 'libphonenumber-js/mobile/examples';
import type { CountryCode } from 'libphonenumber-js';

// Liste complète de tous les pays du monde avec leurs indicatifs téléphoniques
const countries = [
  { code: 'AF', name: 'Afghanistan', dialCode: '+93' },
  { code: 'ZA', name: 'Afrique du Sud', dialCode: '+27' },
  { code: 'AL', name: 'Albanie', dialCode: '+355' },
  { code: 'DZ', name: 'Algérie', dialCode: '+213' },
  { code: 'DE', name: 'Allemagne', dialCode: '+49' },
  { code: 'AD', name: 'Andorre', dialCode: '+376' },
  { code: 'AO', name: 'Angola', dialCode: '+244' },
  { code: 'AI', name: 'Anguilla', dialCode: '+1' },
  { code: 'AQ', name: 'Antarctique', dialCode: '+672' },
  { code: 'AG', name: 'Antigua-et-Barbuda', dialCode: '+1' },
  { code: 'SA', name: 'Arabie saoudite', dialCode: '+966' },
  { code: 'AR', name: 'Argentine', dialCode: '+54' },
  { code: 'AM', name: 'Arménie', dialCode: '+374' },
  { code: 'AW', name: 'Aruba', dialCode: '+297' },
  { code: 'AU', name: 'Australie', dialCode: '+61' },
  { code: 'AT', name: 'Autriche', dialCode: '+43' },
  { code: 'AZ', name: 'Azerbaïdjan', dialCode: '+994' },
  { code: 'BS', name: 'Bahamas', dialCode: '+1' },
  { code: 'BH', name: 'Bahreïn', dialCode: '+973' },
  { code: 'BD', name: 'Bangladesh', dialCode: '+880' },
  { code: 'BB', name: 'Barbade', dialCode: '+1' },
  { code: 'BE', name: 'Belgique', dialCode: '+32' },
  { code: 'BZ', name: 'Belize', dialCode: '+501' },
  { code: 'BJ', name: 'Bénin', dialCode: '+229' },
  { code: 'BM', name: 'Bermudes', dialCode: '+1' },
  { code: 'BT', name: 'Bhoutan', dialCode: '+975' },
  { code: 'BY', name: 'Biélorussie', dialCode: '+375' },
  { code: 'BO', name: 'Bolivie', dialCode: '+591' },
  { code: 'BA', name: 'Bosnie-Herzégovine', dialCode: '+387' },
  { code: 'BW', name: 'Botswana', dialCode: '+267' },
  { code: 'BR', name: 'Brésil', dialCode: '+55' },
  { code: 'BN', name: 'Brunei', dialCode: '+673' },
  { code: 'BG', name: 'Bulgarie', dialCode: '+359' },
  { code: 'BF', name: 'Burkina Faso', dialCode: '+226' },
  { code: 'BI', name: 'Burundi', dialCode: '+257' },
  { code: 'KH', name: 'Cambodge', dialCode: '+855' },
  { code: 'CM', name: 'Cameroun', dialCode: '+237' },
  { code: 'CA', name: 'Canada', dialCode: '+1' },
  { code: 'CV', name: 'Cap-Vert', dialCode: '+238' },
  { code: 'CF', name: 'Centrafrique', dialCode: '+236' },
  { code: 'CL', name: 'Chili', dialCode: '+56' },
  { code: 'CN', name: 'Chine', dialCode: '+86' },
  { code: 'CY', name: 'Chypre', dialCode: '+357' },
  { code: 'CO', name: 'Colombie', dialCode: '+57' },
  { code: 'KM', name: 'Comores', dialCode: '+269' },
  { code: 'CG', name: 'Congo', dialCode: '+242' },
  { code: 'CD', name: 'RD Congo', dialCode: '+243' },
  { code: 'KR', name: 'Corée du Sud', dialCode: '+82' },
  { code: 'KP', name: 'Corée du Nord', dialCode: '+850' },
  { code: 'CR', name: 'Costa Rica', dialCode: '+506' },
  { code: 'CI', name: 'Côte d\'Ivoire', dialCode: '+225' },
  { code: 'HR', name: 'Croatie', dialCode: '+385' },
  { code: 'CU', name: 'Cuba', dialCode: '+53' },
  { code: 'DK', name: 'Danemark', dialCode: '+45' },
  { code: 'DJ', name: 'Djibouti', dialCode: '+253' },
  { code: 'DM', name: 'Dominique', dialCode: '+1' },
  { code: 'EG', name: 'Égypte', dialCode: '+20' },
  { code: 'AE', name: 'Émirats arabes unis', dialCode: '+971' },
  { code: 'EC', name: 'Équateur', dialCode: '+593' },
  { code: 'ER', name: 'Érythrée', dialCode: '+291' },
  { code: 'ES', name: 'Espagne', dialCode: '+34' },
  { code: 'EE', name: 'Estonie', dialCode: '+372' },
  { code: 'SZ', name: 'Eswatini', dialCode: '+268' },
  { code: 'US', name: 'États-Unis', dialCode: '+1' },
  { code: 'ET', name: 'Éthiopie', dialCode: '+251' },
  { code: 'FJ', name: 'Fidji', dialCode: '+679' },
  { code: 'FI', name: 'Finlande', dialCode: '+358' },
  { code: 'FR', name: 'France', dialCode: '+33' },
  { code: 'GA', name: 'Gabon', dialCode: '+241' },
  { code: 'GM', name: 'Gambie', dialCode: '+220' },
  { code: 'GE', name: 'Géorgie', dialCode: '+995' },
  { code: 'GH', name: 'Ghana', dialCode: '+233' },
  { code: 'GI', name: 'Gibraltar', dialCode: '+350' },
  { code: 'GR', name: 'Grèce', dialCode: '+30' },
  { code: 'GD', name: 'Grenade', dialCode: '+1' },
  { code: 'GL', name: 'Groenland', dialCode: '+299' },
  { code: 'GP', name: 'Guadeloupe', dialCode: '+590' },
  { code: 'GU', name: 'Guam', dialCode: '+1' },
  { code: 'GT', name: 'Guatemala', dialCode: '+502' },
  { code: 'GN', name: 'Guinée', dialCode: '+224' },
  { code: 'GW', name: 'Guinée-Bissau', dialCode: '+245' },
  { code: 'GQ', name: 'Guinée équatoriale', dialCode: '+240' },
  { code: 'GY', name: 'Guyana', dialCode: '+592' },
  { code: 'GF', name: 'Guyane française', dialCode: '+594' },
  { code: 'HT', name: 'Haïti', dialCode: '+509' },
  { code: 'HN', name: 'Honduras', dialCode: '+504' },
  { code: 'HK', name: 'Hong Kong', dialCode: '+852' },
  { code: 'HU', name: 'Hongrie', dialCode: '+36' },
  { code: 'IN', name: 'Inde', dialCode: '+91' },
  { code: 'ID', name: 'Indonésie', dialCode: '+62' },
  { code: 'IQ', name: 'Irak', dialCode: '+964' },
  { code: 'IR', name: 'Iran', dialCode: '+98' },
  { code: 'IE', name: 'Irlande', dialCode: '+353' },
  { code: 'IS', name: 'Islande', dialCode: '+354' },
  { code: 'IL', name: 'Israël', dialCode: '+972' },
  { code: 'IT', name: 'Italie', dialCode: '+39' },
  { code: 'JM', name: 'Jamaïque', dialCode: '+1' },
  { code: 'JP', name: 'Japon', dialCode: '+81' },
  { code: 'JO', name: 'Jordanie', dialCode: '+962' },
  { code: 'KZ', name: 'Kazakhstan', dialCode: '+7' },
  { code: 'KE', name: 'Kenya', dialCode: '+254' },
  { code: 'KG', name: 'Kirghizistan', dialCode: '+996' },
  { code: 'KI', name: 'Kiribati', dialCode: '+686' },
  { code: 'KW', name: 'Koweït', dialCode: '+965' },
  { code: 'LA', name: 'Laos', dialCode: '+856' },
  { code: 'LS', name: 'Lesotho', dialCode: '+266' },
  { code: 'LV', name: 'Lettonie', dialCode: '+371' },
  { code: 'LB', name: 'Liban', dialCode: '+961' },
  { code: 'LR', name: 'Libéria', dialCode: '+231' },
  { code: 'LY', name: 'Libye', dialCode: '+218' },
  { code: 'LI', name: 'Liechtenstein', dialCode: '+423' },
  { code: 'LT', name: 'Lituanie', dialCode: '+370' },
  { code: 'LU', name: 'Luxembourg', dialCode: '+352' },
  { code: 'MO', name: 'Macao', dialCode: '+853' },
  { code: 'MK', name: 'Macédoine du Nord', dialCode: '+389' },
  { code: 'MG', name: 'Madagascar', dialCode: '+261' },
  { code: 'MY', name: 'Malaisie', dialCode: '+60' },
  { code: 'MW', name: 'Malawi', dialCode: '+265' },
  { code: 'MV', name: 'Maldives', dialCode: '+960' },
  { code: 'ML', name: 'Mali', dialCode: '+223' },
  { code: 'MT', name: 'Malte', dialCode: '+356' },
  { code: 'MA', name: 'Maroc', dialCode: '+212' },
  { code: 'MH', name: 'Marshall', dialCode: '+692' },
  { code: 'MQ', name: 'Martinique', dialCode: '+596' },
  { code: 'MU', name: 'Maurice', dialCode: '+230' },
  { code: 'MR', name: 'Mauritanie', dialCode: '+222' },
  { code: 'YT', name: 'Mayotte', dialCode: '+262' },
  { code: 'MX', name: 'Mexique', dialCode: '+52' },
  { code: 'FM', name: 'Micronésie', dialCode: '+691' },
  { code: 'MD', name: 'Moldavie', dialCode: '+373' },
  { code: 'MC', name: 'Monaco', dialCode: '+377' },
  { code: 'MN', name: 'Mongolie', dialCode: '+976' },
  { code: 'ME', name: 'Monténégro', dialCode: '+382' },
  { code: 'MS', name: 'Montserrat', dialCode: '+1' },
  { code: 'MZ', name: 'Mozambique', dialCode: '+258' },
  { code: 'MM', name: 'Myanmar', dialCode: '+95' },
  { code: 'NA', name: 'Namibie', dialCode: '+264' },
  { code: 'NR', name: 'Nauru', dialCode: '+674' },
  { code: 'NP', name: 'Népal', dialCode: '+977' },
  { code: 'NI', name: 'Nicaragua', dialCode: '+505' },
  { code: 'NE', name: 'Niger', dialCode: '+227' },
  { code: 'NG', name: 'Nigeria', dialCode: '+234' },
  { code: 'NU', name: 'Niue', dialCode: '+683' },
  { code: 'NO', name: 'Norvège', dialCode: '+47' },
  { code: 'NC', name: 'Nouvelle-Calédonie', dialCode: '+687' },
  { code: 'NZ', name: 'Nouvelle-Zélande', dialCode: '+64' },
  { code: 'OM', name: 'Oman', dialCode: '+968' },
  { code: 'UG', name: 'Ouganda', dialCode: '+256' },
  { code: 'UZ', name: 'Ouzbékistan', dialCode: '+998' },
  { code: 'PK', name: 'Pakistan', dialCode: '+92' },
  { code: 'PW', name: 'Palaos', dialCode: '+680' },
  { code: 'PS', name: 'Palestine', dialCode: '+970' },
  { code: 'PA', name: 'Panama', dialCode: '+507' },
  { code: 'PG', name: 'Papouasie-Nouvelle-Guinée', dialCode: '+675' },
  { code: 'PY', name: 'Paraguay', dialCode: '+595' },
  { code: 'NL', name: 'Pays-Bas', dialCode: '+31' },
  { code: 'PE', name: 'Pérou', dialCode: '+51' },
  { code: 'PH', name: 'Philippines', dialCode: '+63' },
  { code: 'PL', name: 'Pologne', dialCode: '+48' },
  { code: 'PF', name: 'Polynésie française', dialCode: '+689' },
  { code: 'PR', name: 'Porto Rico', dialCode: '+1' },
  { code: 'PT', name: 'Portugal', dialCode: '+351' },
  { code: 'QA', name: 'Qatar', dialCode: '+974' },
  { code: 'RE', name: 'La Réunion', dialCode: '+262' },
  { code: 'RO', name: 'Roumanie', dialCode: '+40' },
  { code: 'GB', name: 'Royaume-Uni', dialCode: '+44' },
  { code: 'RU', name: 'Russie', dialCode: '+7' },
  { code: 'RW', name: 'Rwanda', dialCode: '+250' },
  { code: 'KN', name: 'Saint-Kitts-et-Nevis', dialCode: '+1' },
  { code: 'LC', name: 'Sainte-Lucie', dialCode: '+1' },
  { code: 'VC', name: 'Saint-Vincent-et-les-Grenadines', dialCode: '+1' },
  { code: 'PM', name: 'Saint-Pierre-et-Miquelon', dialCode: '+508' },
  { code: 'SB', name: 'Salomon', dialCode: '+677' },
  { code: 'SV', name: 'Salvador', dialCode: '+503' },
  { code: 'WS', name: 'Samoa', dialCode: '+685' },
  { code: 'SM', name: 'Saint-Marin', dialCode: '+378' },
  { code: 'ST', name: 'São Tomé-et-Príncipe', dialCode: '+239' },
  { code: 'SN', name: 'Sénégal', dialCode: '+221' },
  { code: 'RS', name: 'Serbie', dialCode: '+381' },
  { code: 'SC', name: 'Seychelles', dialCode: '+248' },
  { code: 'SL', name: 'Sierra Leone', dialCode: '+232' },
  { code: 'SG', name: 'Singapour', dialCode: '+65' },
  { code: 'SK', name: 'Slovaquie', dialCode: '+421' },
  { code: 'SI', name: 'Slovénie', dialCode: '+386' },
  { code: 'SO', name: 'Somalie', dialCode: '+252' },
  { code: 'SD', name: 'Soudan', dialCode: '+249' },
  { code: 'SS', name: 'Soudan du Sud', dialCode: '+211' },
  { code: 'LK', name: 'Sri Lanka', dialCode: '+94' },
  { code: 'SE', name: 'Suède', dialCode: '+46' },
  { code: 'CH', name: 'Suisse', dialCode: '+41' },
  { code: 'SR', name: 'Suriname', dialCode: '+597' },
  { code: 'SJ', name: 'Svalbard et Jan Mayen', dialCode: '+47' },
  { code: 'SY', name: 'Syrie', dialCode: '+963' },
  { code: 'TJ', name: 'Tadjikistan', dialCode: '+992' },
  { code: 'TW', name: 'Taïwan', dialCode: '+886' },
  { code: 'TZ', name: 'Tanzanie', dialCode: '+255' },
  { code: 'TD', name: 'Tchad', dialCode: '+235' },
  { code: 'CZ', name: 'Tchéquie', dialCode: '+420' },
  { code: 'TH', name: 'Thaïlande', dialCode: '+66' },
  { code: 'TL', name: 'Timor oriental', dialCode: '+670' },
  { code: 'TG', name: 'Togo', dialCode: '+228' },
  { code: 'TK', name: 'Tokelau', dialCode: '+690' },
  { code: 'TO', name: 'Tonga', dialCode: '+676' },
  { code: 'TT', name: 'Trinité-et-Tobago', dialCode: '+1' },
  { code: 'TN', name: 'Tunisie', dialCode: '+216' },
  { code: 'TM', name: 'Turkménistan', dialCode: '+993' },
  { code: 'TR', name: 'Turquie', dialCode: '+90' },
  { code: 'TV', name: 'Tuvalu', dialCode: '+688' },
  { code: 'UA', name: 'Ukraine', dialCode: '+380' },
  { code: 'UY', name: 'Uruguay', dialCode: '+598' },
  { code: 'VU', name: 'Vanuatu', dialCode: '+678' },
  { code: 'VA', name: 'Vatican', dialCode: '+39' },
  { code: 'VE', name: 'Venezuela', dialCode: '+58' },
  { code: 'VN', name: 'Viêt Nam', dialCode: '+84' },
  { code: 'VG', name: 'Îles Vierges britanniques', dialCode: '+1' },
  { code: 'VI', name: 'Îles Vierges américaines', dialCode: '+1' },
  { code: 'WF', name: 'Wallis-et-Futuna', dialCode: '+681' },
  { code: 'YE', name: 'Yémen', dialCode: '+967' },
  { code: 'ZM', name: 'Zambie', dialCode: '+260' },
  { code: 'ZW', name: 'Zimbabwe', dialCode: '+263' },
];

const buildSchema = (
  emailError: string,
  phoneError: string | undefined,
  dialCode: string,
  expectedNationalDigits?: number
) =>
  z.object({
    email: z.string().email(emailError).optional().or(z.literal('')),
    name: z.string().optional().or(z.literal('')),
    phone: z
      .string()
      .optional()
      .or(z.literal(''))
      .refine((val) => {
        if (!val) return true;
        return /^\+\d+$/.test(val);
      }, phoneError || 'Le téléphone est invalide')
      // Vérifie que le numéro commence bien par l'indicatif du pays sélectionné
      .refine((val) => {
        if (!val) return true;
        return val.startsWith(dialCode);
      }, phoneError || 'Le téléphone ne correspond pas au pays sélectionné')
      // Vérifie le nombre exact de chiffres après l'indicatif
      .refine((val) => {
        if (!val) return true;
        const national = val.slice(dialCode.length);
        if (!/^\d+$/.test(national)) return false;

        // Si on a pu calculer une longueur exacte pour le pays sélectionné :
        if (expectedNationalDigits !== undefined) {
          return national.length === expectedNationalDigits;
        }

        // Fallback si la lib ne fournit pas d'exemple pour ce pays :
        // on garde une règle approximative pour ne pas bloquer la saisie.
        return national.length >= 6 && national.length <= 15;
      }, phoneError || 'Le téléphone ne correspond pas au format du pays sélectionné'),
    country: z.string().optional().or(z.literal('')),
    problem: z.string().optional().or(z.literal('')),
    currentSituation: z.string().optional().or(z.literal('')),
    desiredSolution: z.string().optional().or(z.literal('')),
    budget: z.string().optional().or(z.literal('')),
    deadline: z.string().optional().or(z.literal('')),
  });

type FormData = z.infer<ReturnType<typeof buildSchema>>;

interface FileWithPreview {
  file: File;
  preview?: string;
  displayType: 'text' | 'audio' | 'video' | 'image';
}

export default function NeedForm() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [step, setStep] = useState(1);
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [summary, setSummary] = useState('');
  const [summaryModel, setSummaryModel] = useState<string | null>(null);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [summaryIteration, setSummaryIteration] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [recordingType, setRecordingType] = useState<'video' | 'audio' | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<string>('FR');
  const dialCodeForSelectedCountry =
    countries.find((c) => c.code === selectedCountry)?.dialCode || '+33';

  const phoneExample = useMemo(() => {
    try {
      // getExampleNumber nécessite l'objet "examples"
      return getExampleNumber(selectedCountry as CountryCode, examples);
    } catch {
      return undefined;
    }
  }, [selectedCountry]);

  const expectedNationalDigits = phoneExample?.nationalNumber
    ? String(phoneExample.nationalNumber).length
    : undefined;

  const phonePlaceholder = useMemo(() => {
    if (!phoneExample?.nationalNumber) return t('needForm.fields.phone.placeholder');
    const digits = String(phoneExample.nationalNumber).replace(/\D/g, '');
    if (!digits) return t('needForm.fields.phone.placeholder');

    // France : 6 12 34 56 78 (9 chiffres après l'indicatif +33)
    if (digits.length === 9) {
      return `${digits.slice(0, 1)} ${digits.slice(1, 3)} ${digits.slice(3, 5)} ${digits.slice(5, 7)} ${digits.slice(7, 9)}`;
    }

    // Autres pays : groupage par paquets de 3 chiffres
    const groups: string[] = [];
    let i = digits.length;
    while (i > 0) {
      const start = Math.max(0, i - 3);
      groups.unshift(digits.slice(start, i));
      i = start;
    }
    return groups.join(' ');
  }, [phoneExample, t]);

  const formSchema = useMemo(
    () =>
      buildSchema(
        t('needForm.fields.email.error'),
        t('needForm.fields.phone.error'),
        dialCodeForSelectedCountry,
        expectedNationalDigits
      ),
    [t, selectedCountry, dialCodeForSelectedCountry, expectedNationalDigits]
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    mode: 'onChange',
  });

  // Auto-save to localStorage
  const formData = watch();

  // Au moins un champ permettant de générer un résumé est renseigné (les fichiers ne participent pas encore au résumé IA)
  const hasSummaryInput = !!(
    (formData.problem && formData.problem.trim()) ||
    (formData.currentSituation && formData.currentSituation.trim()) ||
    (formData.desiredSolution && formData.desiredSolution.trim()) ||
    (formData.budget && formData.budget.trim()) ||
    (formData.deadline && formData.deadline.trim())
  );
  
  useEffect(() => {
    const saved = localStorage.getItem('needForm');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Restore form data if needed
      } catch {}
    }
  }, []);

  useEffect(() => {
    if (formData.email || formData.problem) {
      localStorage.setItem('needForm', JSON.stringify(formData));
    }
  }, [formData]);

  // Fonction pour convertir les images en formats universels si nécessaire
  const convertImageToUniversalFormat = async (file: File): Promise<File> => {
    // Si c'est déjà JPG, on garde tel quel
    if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
      return file;
    }

    // Convertir tous les autres formats (PNG, webp, heic, etc.) en JPG pour compatibilité universelle
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = document.createElement('img');
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0);
            canvas.toBlob((blob) => {
              if (blob) {
                const fileName = file.name.replace(/\.[^/.]+$/, '') + '.jpg';
                // Créer un File avec le bon type MIME pour JPG
                const convertedFile = new File([blob], fileName, { 
                  type: 'image/jpeg',
                  lastModified: Date.now() 
                });
                resolve(convertedFile);
              } else {
                reject(new Error('Erreur de conversion'));
              }
            }, 'image/jpeg', 0.9);
          } else {
            reject(new Error('Impossible de créer le contexte canvas'));
          }
        };
        img.onerror = () => reject(new Error('Erreur de chargement de l\'image'));
        if (e.target?.result) {
          img.src = e.target.result as string;
        }
      };
      reader.onerror = () => reject(new Error('Erreur de lecture du fichier'));
      reader.readAsDataURL(file);
    });
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    const mapped: FileWithPreview[] = [];
    
    for (const file of selectedFiles) {
      let finalFile = file;
      
      // Convertir les images non universelles en JPG
      if (file.type.startsWith('image/')) {
        // Si ce n'est pas déjà JPG, convertir en JPG
        if (file.type !== 'image/jpeg' && file.type !== 'image/jpg') {
          try {
            finalFile = await convertImageToUniversalFormat(file);
            toast.info(`Image convertie en JPG pour compatibilité`);
          } catch (error) {
            console.error('Erreur de conversion d\'image:', error);
            // Continuer avec le fichier original en cas d'erreur
          }
        }
        // S'assurer que le nom de fichier a l'extension .jpg
        if (!finalFile.name.toLowerCase().endsWith('.jpg') && !finalFile.name.toLowerCase().endsWith('.jpeg')) {
          const baseName = finalFile.name.replace(/\.[^/.]+$/, '');
          finalFile = new File([finalFile], `${baseName}.jpg`, { 
            type: 'image/jpeg',
            lastModified: finalFile.lastModified 
          });
        }
      }

      mapped.push({
        file: finalFile,
        displayType: getFileType(finalFile),
        preview: finalFile.type.startsWith('image/') ? URL.createObjectURL(finalFile) : undefined,
      });
    }

    setFiles((prev) => [...prev, ...mapped]);
  };

  // Fonction pour détecter le meilleur format supporté
  const getBestMimeType = (type: 'video' | 'audio'): string => {
    // Formats universels prioritaires
    const videoFormats = [
      'video/mp4',           // Format universel le plus compatible
      'video/webm;codecs=vp9,opus',  // WebM avec codecs modernes
      'video/webm;codecs=vp8,opus',  // WebM avec codecs classiques
      'video/webm',          // WebM basique
      'video/quicktime',     // Pour Safari/iOS
    ];
    
    const audioFormats = [
      'audio/mp4',           // MP4 audio (m4a)
      'audio/mpeg',          // MP3 (peut ne pas être supporté par MediaRecorder)
      'audio/webm;codecs=opus',  // WebM avec Opus
      'audio/webm',          // WebM basique
      'audio/ogg;codecs=opus',   // OGG avec Opus
      'audio/ogg',           // OGG basique
    ];

    const formats = type === 'video' ? videoFormats : audioFormats;
    
    for (const format of formats) {
      if (MediaRecorder.isTypeSupported(format)) {
        return format;
      }
    }
    
    // Fallback par défaut
    return type === 'video' ? 'video/webm' : 'audio/webm';
  };

  // Fonction pour obtenir l'extension de fichier selon le mimeType
  // Toujours retourner les extensions universelles pour faciliter l'ouverture par l'admin
  const getFileExtension = (mimeType: string, type: 'video' | 'audio'): string => {
    // Pour les vidéos, toujours utiliser .mp4 (extension universelle)
    if (type === 'video') {
      return 'mp4';
    }
    // Pour les audios, toujours utiliser .mp3 (extension universelle)
    if (type === 'audio') {
      return 'mp3';
    }
    // Fallback (ne devrait jamais arriver)
    return type === 'video' ? 'mp4' : 'mp3';
  };

  const startRecording = async (type: 'video' | 'audio') => {
    try {
      // Vérifier que l'API est disponible avec diagnostics détaillés
      if (typeof navigator === 'undefined') {
        throw new Error('Navigateur non détecté. Cette fonctionnalité nécessite un navigateur.');
      }

      if (!navigator.mediaDevices) {
        // Vérifier si c'est un problème de contexte sécurisé (HTTPS requis)
        const isSecureContext = window.isSecureContext || location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
        if (!isSecureContext) {
          throw new Error('L\'accès aux périphériques média nécessite une connexion sécurisée (HTTPS). Veuillez utiliser HTTPS ou tester en localhost.');
        }
        throw new Error('L\'API mediaDevices n\'est pas disponible dans votre navigateur. Vérifiez que vous utilisez une version récente de Chrome, Firefox, Safari ou Edge.');
      }

      if (typeof navigator.mediaDevices.getUserMedia !== 'function') {
        throw new Error('getUserMedia n\'est pas disponible. Vérifiez que votre navigateur est à jour.');
      }

      // Contraintes plus flexibles pour une meilleure compatibilité
      let constraints: MediaStreamConstraints;
      
      if (type === 'video') {
        // Essayer d'abord avec des contraintes idéales, puis fallback sur des contraintes minimales
        constraints = { 
          video: { 
            width: { ideal: 1280, min: 640 },
            height: { ideal: 720, min: 480 },
            facingMode: { ideal: 'environment' } // Caméra arrière sur mobile, mais pas obligatoire
          }, 
          audio: true 
        };
      } else {
        constraints = { 
          audio: {
            echoCancellation: { ideal: true },
            noiseSuppression: { ideal: true },
            autoGainControl: { ideal: true }
          }
        };
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (fallbackError: any) {
        // Si les contraintes idéales échouent, essayer avec des contraintes minimales
        console.warn('Contraintes idéales échouées, tentative avec contraintes minimales:', fallbackError);
        const minimalConstraints: MediaStreamConstraints = 
          type === 'video' 
            ? { video: true, audio: true }
            : { audio: true };
        stream = await navigator.mediaDevices.getUserMedia(minimalConstraints);
      }
      setMediaStream(stream);
      setRecordingType(type);
      setIsRecording(true);

      if (type === 'video' && videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      const mimeType = getBestMimeType(type);
      const options: MediaRecorderOptions = {
        mimeType,
        // Améliorer la qualité
        videoBitsPerSecond: type === 'video' ? 2500000 : undefined, // 2.5 Mbps pour vidéo
        audioBitsPerSecond: type === 'audio' ? 128000 : undefined,  // 128 kbps pour audio
      };

      // Vérifier si le MIME type est supporté, sinon utiliser le type par défaut
      let finalMimeType = mimeType;
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        console.warn(`MIME type ${mimeType} not supported, trying alternatives`);
        const alternatives = type === 'video' 
          ? ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4']
          : ['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg'];
        
        for (const alt of alternatives) {
          if (MediaRecorder.isTypeSupported(alt)) {
            finalMimeType = alt;
            break;
          }
        }
        // Si aucun n'est supporté, laisser le navigateur choisir
        if (!MediaRecorder.isTypeSupported(finalMimeType)) {
          delete options.mimeType;
        } else {
          options.mimeType = finalMimeType;
        }
      }

      const mediaRecorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mediaRecorder;
      recordedChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const finalMimeType = mimeType.split(';')[0]; // Enlever les codecs pour le Blob
        const blob = new Blob(recordedChunksRef.current, { 
          type: finalMimeType
        });
        
        // Toujours utiliser les extensions universelles : .mp4 pour vidéo, .mp3 pour audio
        const extension = getFileExtension(mimeType, type);
        const fileName = `${type === 'video' ? 'video' : 'audio'}-${Date.now()}.${extension}`;
        
        // Créer le fichier avec le bon nom et le bon type MIME pour l'extension
        const finalMimeTypeForFile = type === 'video' ? 'video/mp4' : 'audio/mpeg';
        const file = new File([blob], fileName, { 
          type: finalMimeTypeForFile,
          lastModified: Date.now() 
        });

        const mapped: FileWithPreview = {
          file,
          displayType: type === 'video' ? 'video' : 'audio',
          preview: type === 'video' ? URL.createObjectURL(blob) : undefined,
        };

        setFiles((prev) => [...prev, mapped]);
        stopRecording();
      };

      // Démarrer l'enregistrement avec des chunks pour éviter la perte de données
      mediaRecorder.start(1000); // Chunk toutes les secondes
    } catch (error: any) {
      console.error('Error accessing media devices:', error);
      let errorMessage = t('needForm.alerts.mediaAccessError') || 'Erreur d\'accès aux périphériques média';
      
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        errorMessage = 'Permission refusée. Veuillez autoriser l\'accès à la caméra/microphone dans les paramètres de votre navigateur et réessayer.';
      } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
        errorMessage = 'Aucun périphérique média trouvé. Vérifiez que votre caméra/microphone est connecté et fonctionne.';
      } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
        errorMessage = 'Le périphérique est déjà utilisé par une autre application. Fermez les autres applications utilisant la caméra/microphone et réessayez.';
      } else if (error.name === 'OverconstrainedError' || error.name === 'ConstraintNotSatisfiedError') {
        errorMessage = 'Les contraintes demandées ne peuvent pas être satisfaites. Vérifiez que votre périphérique supporte les fonctionnalités requises.';
      } else if (error.message && error.message.includes('getUserMedia n\'est pas supporté')) {
        errorMessage = error.message;
      } else if (error.message) {
        errorMessage = `Erreur: ${error.message}`;
      }
      
      toast.error(errorMessage);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (mediaStream) {
      mediaStream.getTracks().forEach(track => track.stop());
      setMediaStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsRecording(false);
    setRecordingType(null);
  };

  const capturePhoto = async () => {
    try {
      // Vérifier que l'API est disponible avec diagnostics détaillés
      if (typeof navigator === 'undefined') {
        throw new Error('Navigateur non détecté. Cette fonctionnalité nécessite un navigateur.');
      }

      if (!navigator.mediaDevices) {
        // Vérifier si c'est un problème de contexte sécurisé (HTTPS requis)
        const isSecureContext = window.isSecureContext || location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
        if (!isSecureContext) {
          throw new Error('L\'accès aux périphériques média nécessite une connexion sécurisée (HTTPS). Veuillez utiliser HTTPS ou tester en localhost.');
        }
        throw new Error('L\'API mediaDevices n\'est pas disponible dans votre navigateur. Vérifiez que vous utilisez une version récente de Chrome, Firefox, Safari ou Edge.');
      }

      if (typeof navigator.mediaDevices.getUserMedia !== 'function') {
        throw new Error('getUserMedia n\'est pas disponible. Vérifiez que votre navigateur est à jour.');
      }

      let stream: MediaStream;
      try {
        // Essayer d'abord avec des contraintes idéales
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: { ideal: 1920, min: 640 },
            height: { ideal: 1080, min: 480 },
            facingMode: { ideal: 'environment' } // Caméra arrière sur mobile, mais pas obligatoire
          } 
        });
      } catch (fallbackError: any) {
        // Si les contraintes idéales échouent, essayer avec des contraintes minimales
        console.warn('Contraintes idéales échouées pour la photo, tentative avec contraintes minimales:', fallbackError);
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }
      const video = document.createElement('video');
      video.srcObject = stream;
      video.setAttribute('playsinline', 'true'); // Pour iOS
      video.play();

      video.onloadedmetadata = () => {
        const canvas = document.createElement('canvas');
        // Limiter la résolution max pour éviter les fichiers trop lourds
        const maxWidth = 1920;
        const maxHeight = 1080;
        let width = video.videoWidth;
        let height = video.videoHeight;

        // Redimensionner si nécessaire
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.floor(width * ratio);
          height = Math.floor(height * ratio);
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, width, height);
          
          // Convertir en JPG pour réduire la taille (format universel)
          // Qualité 0.9 pour un bon compromis taille/qualité
          canvas.toBlob((blob) => {
            if (blob) {
              const fileName = `photo-${Date.now()}.jpg`;
              // Créer un File avec le bon type MIME pour JPG
              const file = new File([blob], fileName, { 
                type: 'image/jpeg',
                lastModified: Date.now() 
              });
              const mapped: FileWithPreview = {
                file,
                displayType: 'image',
                preview: URL.createObjectURL(blob),
              };
              setFiles((prev) => [...prev, mapped]);
              toast.success('Photo capturée avec succès');
            }
          }, 'image/jpeg', 0.9);
        }
        stream.getTracks().forEach(track => track.stop());
      };
    } catch (error: any) {
      console.error('Error capturing photo:', error);
      let errorMessage = t('needForm.alerts.mediaAccessError') || 'Erreur d\'accès à la caméra';
      
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        errorMessage = 'Permission refusée. Veuillez autoriser l\'accès à la caméra dans les paramètres de votre navigateur et réessayer.';
      } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
        errorMessage = 'Aucune caméra trouvée. Vérifiez que votre caméra est connectée et fonctionne.';
      } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
        errorMessage = 'La caméra est déjà utilisée par une autre application. Fermez les autres applications utilisant la caméra et réessayez.';
      } else if (error.name === 'OverconstrainedError' || error.name === 'ConstraintNotSatisfiedError') {
        errorMessage = 'Les contraintes demandées ne peuvent pas être satisfaites. Vérifiez que votre caméra supporte les fonctionnalités requises.';
      } else if (error.message && error.message.includes('getUserMedia n\'est pas supporté')) {
        errorMessage = error.message;
      } else if (error.message) {
        errorMessage = `Erreur: ${error.message}`;
      }
      
      toast.error(errorMessage);
    }
  };

  const generateSummary = async () => {
    setIsGeneratingSummary(true);
    try {
      const payload = {
        email: formData.email || null,
        name: formData.name || null,
        phone: formData.phone || null,
        problem: formData.problem || null,
        currentSituation: formData.currentSituation || null,
        desiredSolution: formData.desiredSolution || null,
        budget: formData.budget || null,
        deadline: formData.deadline || null,
        files: files.map((f) => ({ name: f.file.name, type: f.displayType })),
        language,
        previousSummary: summary || null, // Envoyer le résumé précédent pour amélioration
        iteration: summaryIteration,
      };

      const res = await fetch('/api/generate-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || t('needForm.alerts.generateError'));
      }

      const data = await res.json();
      const summaryText = typeof data.summary === 'string' ? data.summary : '';
      setSummary(summaryText);
      setSummaryIteration((prev) => prev + 1); // Incrémenter l'itération
      if (data.aiModel) setSummaryModel(data.aiModel);
      toast.success(
        summaryIteration > 0 
          ? (t('needForm.alerts.generateImproved') || 'Résumé amélioré généré avec succès')
          : t('needForm.alerts.generateSuccess')
      );
    } catch (error: any) {
      let errorMessage = t('needForm.alerts.generateError') || 'Erreur lors de la génération du résumé';
      
      // Gestion spécifique des erreurs selon le type
      if (error.message?.includes('quota') || error.message?.includes('429')) {
        errorMessage = 'Quota OpenAI dépassé. Veuillez vérifier votre plan et vos factures sur platform.openai.com/account/billing';
      } else if (error.message?.includes('401') || error.message?.includes('Invalid API key')) {
        errorMessage = 'Clé API OpenAI invalide. Veuillez vérifier votre configuration.';
      } else if (error.message?.includes('rate limit')) {
        errorMessage = 'Limite de requêtes atteinte. Veuillez réessayer dans quelques instants.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
      console.error('Erreur génération résumé:', error);
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const getFileType = (file: File): FileWithPreview['displayType'] => {
    if (file.type.startsWith('image/')) return 'image';
    if (file.type.startsWith('audio/')) return 'audio';
    if (file.type.startsWith('video/')) return 'video';
    return 'text';
  };

  const removeFile = (index: number) => {
    setFiles((prev) => {
      const newFiles = [...prev];
      const item = newFiles[index];
      if (item?.preview) URL.revokeObjectURL(item.preview);
      newFiles.splice(index, 1);
      return newFiles;
    });
  };

  const clearFiles = () => {
    setFiles((prev) => {
      prev.forEach((item) => {
        if (item.preview) URL.revokeObjectURL(item.preview);
      });
      return [];
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (isRecording) {
      stopRecording();
    }
  };

  // Nettoyer les streams à la fermeture
  useEffect(() => {
    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [mediaStream]);

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      const formDataToSend = new FormData();
      if (data.email && data.email.trim()) {
        formDataToSend.append('email', data.email);
      }
      if (data.name) formDataToSend.append('name', data.name);
      // Téléphone : envoi dès que la valeur est au format attendu (+ + chiffres)
      // Note: la validation zod garantit déjà qu'on n'envoie pas seulement l'indicatif.
      if (data.phone) {
        const phoneValue = data.phone.trim();
        if (/^\+\d+$/.test(phoneValue)) {
          formDataToSend.append('phone', phoneValue);
        }
      }
      formDataToSend.append('problem', data.problem || '');
      if (data.currentSituation) formDataToSend.append('currentSituation', data.currentSituation);
      if (data.desiredSolution) formDataToSend.append('desiredSolution', data.desiredSolution);
      if (data.budget) formDataToSend.append('budget', data.budget);
      if (data.deadline) formDataToSend.append('deadline', data.deadline);
      formDataToSend.append('language', language);

      files.forEach((item) => {
        formDataToSend.append('files', item.file);
      });
      if (summary) {
        formDataToSend.append('aiSummary', summary);
      }

      const response = await fetch('/api/needs', {
        method: 'POST',
        body: formDataToSend,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || t('needForm.alerts.submitError'));
      }

      const result = await response.json();
      localStorage.removeItem('needForm');
      toast.success(t('needForm.alerts.submitSuccess'));
      router.push(`/needs/${result.id}`);
    } catch (error: any) {
      const errorMessage = error.message || t('needForm.alerts.submitError');
      toast.error(errorMessage);
      console.error('Erreur soumission formulaire:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card bg-base-100 shadow-2xl"
      >
        <div className="card-body p-4 sm:p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 break-words">{t('needForm.title')}</h1>
          <p className="text-sm sm:text-base text-base-content/70 mb-6 sm:mb-8 break-words">{t('needForm.subtitle')}</p>

          {/* Progress Steps */}
          <div className="w-full mb-8 overflow-x-auto -mx-4 px-4">
            <ul className="steps steps-horizontal" style={{ minWidth: 'max-content' }}>
              <li className={`step ${step >= 1 ? 'step-primary' : ''} whitespace-nowrap`} style={{ minWidth: 'fit-content' }}>
                <span className="text-[10px] sm:text-xs md:text-sm lg:text-base px-1">{t('needForm.steps.info')}</span>
              </li>
              <li className={`step ${step >= 2 ? 'step-primary' : ''} whitespace-nowrap`} style={{ minWidth: 'fit-content' }}>
                <span className="text-[10px] sm:text-xs md:text-sm lg:text-base px-1">{t('needForm.steps.details')}</span>
              </li>
              <li className={`step ${step >= 3 ? 'step-primary' : ''} whitespace-nowrap`} style={{ minWidth: 'fit-content' }}>
                <span className="text-[10px] sm:text-xs md:text-sm lg:text-base px-1">{t('needForm.steps.files')}</span>
              </li>
              <li className={`step ${step >= 4 ? 'step-primary' : ''} whitespace-nowrap`} style={{ minWidth: 'fit-content' }}>
                <span className="text-[10px] sm:text-xs md:text-sm lg:text-base px-1">{t('needForm.steps.review')}</span>
              </li>
            </ul>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Step 1: Basic Info */}
            {step === 1 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">{t('needForm.fields.email.label')}</span>
                  </label>
                  <input
                    type="email"
                    {...register('email')}
                    className={`input input-bordered w-full ${errors.email ? 'input-error' : ''}`}
                    placeholder={t('needForm.fields.email.placeholder')}
                  />
                  {errors.email && (
                    <label className="label">
                      <span className="label-text-alt text-error">{errors.email.message}</span>
                    </label>
                  )}
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">{t('needForm.fields.name.label')}</span>
                  </label>
                  <input
                    type="text"
                    {...register('name')}
                    className="input input-bordered w-full"
                    placeholder={t('needForm.fields.name.placeholder')}
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">{t('needForm.fields.phone.label')}</span>
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2 items-stretch">
                    <select
                      value={selectedCountry}
                      onChange={(e) => {
                        const newCountryCode = e.target.value;
                        const newDialCode = countries.find(c => c.code === newCountryCode)?.dialCode || '';
                        const oldDialCode = countries.find(c => c.code === selectedCountry)?.dialCode || '';
                        setSelectedCountry(newCountryCode);
                        const currentPhone = watch('phone') || '';
                        let digits = currentPhone.startsWith(oldDialCode)
                          ? currentPhone.slice(oldDialCode.length)
                          : currentPhone.replace(/\D/g, '');
                        setValue('phone', digits ? (newDialCode + digits) : '');
                      }}
                      className="select select-bordered w-full sm:w-auto sm:min-w-[140px] sm:max-w-[200px] min-h-[3rem] h-[3rem]"
                    >
                      {countries.map((country) => (
                        <option key={country.code} value={country.code}>
                          {country.name}
                        </option>
                      ))}
                    </select>
                    {/* Indicatif non modifiable */}
                    <span
                      className="inline-flex items-center px-4 min-h-[3rem] h-[3rem] bg-base-200 border border-base-300 rounded-lg text-base-content select-none"
                      aria-hidden
                    >
                      {countries.find(c => c.code === selectedCountry)?.dialCode || '+33'}
                    </span>
                    {/* Saisie : chiffres uniquement */}
                    <input
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      value={(() => {
                        const dialCode = countries.find(c => c.code === selectedCountry)?.dialCode || '';
                        const full = watch('phone') || '';
                        return full.startsWith(dialCode) ? full.slice(dialCode.length) : full.replace(/\D/g, '');
                      })()}
                      onChange={(e) => {
                        const dialCode = countries.find(c => c.code === selectedCountry)?.dialCode || '';
                        const digits = e.target.value.replace(/\D/g, '');
                      // Ne remplir le champ qu'avec au moins 1 chiffre national
                      setValue('phone', digits ? (dialCode + digits) : '', { shouldValidate: true });
                      }}
                      onFocus={(e) => {
                        const dialCode = countries.find(c => c.code === selectedCountry)?.dialCode || '';
                        const full = watch('phone') || '';
                      if (!full) return;
                      if (!full.startsWith(dialCode)) {
                        const digits = full.replace(/\D/g, '');
                        setValue('phone', digits ? (dialCode + digits) : '', { shouldValidate: true });
                      }
                      }}
                      className={`input input-bordered flex-1 min-w-0 min-h-[3rem] h-[3rem] ${errors.phone ? 'input-error' : ''}`}
                      placeholder={phonePlaceholder}
                    />
                  </div>
                  {errors.phone && (
                    <label className="label">
                      <span className="label-text-alt text-error">{errors.phone.message}</span>
                    </label>
                  )}
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">{t('needForm.fields.problem.label')}</span>
                  </label>
                  <textarea
                    {...register('problem')}
                    className={`textarea textarea-bordered w-full h-32 ${errors.problem ? 'textarea-error' : ''}`}
                    placeholder={t('needForm.fields.problem.placeholder')}
                  />
                  {errors.problem && (
                    <label className="label">
                      <span className="label-text-alt text-error">{errors.problem.message}</span>
                    </label>
                  )}
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="btn btn-primary"
                  >
                    {t('needForm.buttons.next')}
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Details */}
            {step === 2 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">{t('needForm.fields.currentSituation.label')}</span>
                  </label>
                  <textarea
                    {...register('currentSituation')}
                    className="textarea textarea-bordered w-full h-24"
                    placeholder={t('needForm.fields.currentSituation.placeholder')}
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">{t('needForm.fields.desiredSolution.label')}</span>
                  </label>
                  <textarea
                    {...register('desiredSolution')}
                    className="textarea textarea-bordered w-full h-24"
                    placeholder={t('needForm.fields.desiredSolution.placeholder')}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="form-control">
                    <label className="label">
                      <span className="label-text">{t('needForm.fields.budget.label')}</span>
                    </label>
                    <input
                      type="text"
                      {...register('budget')}
                      className="input input-bordered w-full"
                    />
                  </div>

                  <div className="form-control">
                    <label className="label">
                      <span className="label-text">{t('needForm.fields.deadline.label')}</span>
                    </label>
                    <input
                      type="text"
                      {...register('deadline')}
                      className="input input-bordered w-full"
                    />
                  </div>
                </div>

                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="btn btn-ghost"
                  >
                    {t('needForm.buttons.previous')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="btn btn-primary"
                  >
                    {t('needForm.buttons.next')}
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Files */}
            {step === 3 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">{t('needForm.fields.files.label')}</span>
                  </label>
                  <div className="flex gap-2 mb-2">
                    <input
                      ref={fileInputRef}
                      id="need-files-input"
                      type="file"
                      multiple
                      onChange={handleFileSelect}
                      className="hidden"
                      accept="*/*"
                      capture="environment"
                    />
                    <label
                      htmlFor="need-files-input"
                      className="btn btn-outline btn-sm flex-1 gap-2 justify-center sm:justify-start"
                    >
                      <Paperclip className="w-4 h-4" />
                      <span>{t('needForm.fields.files.choose')}</span>
                    </label>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={clearFiles}
                    >
                      {t('needForm.fields.files.clear')}
                    </button>
                  </div>
                  
                  {/* Boutons de capture directe */}
                  <div className="flex flex-wrap gap-2 mb-2">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm flex-1 sm:flex-none"
                      onClick={capturePhoto}
                      disabled={isRecording}
                    >
                      <Camera className="w-4 h-4 mr-1" />
                      <span className="hidden xs:inline">{t('needForm.fields.files.capturePhoto') || 'Photo'}</span>
                      <span className="xs:hidden">📷</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm flex-1 sm:flex-none"
                      onClick={() => isRecording && recordingType === 'video' ? stopRecording() : startRecording('video')}
                    >
                      <Video className={`w-4 h-4 mr-1 ${isRecording && recordingType === 'video' ? 'animate-pulse' : ''}`} />
                      <span className="hidden xs:inline">
                        {isRecording && recordingType === 'video' 
                          ? (t('needForm.fields.files.stopVideo') || 'Arrêter')
                          : (t('needForm.fields.files.captureVideo') || 'Vidéo')}
                      </span>
                      <span className="xs:hidden">{isRecording && recordingType === 'video' ? '⏹' : '🎥'}</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm flex-1 sm:flex-none"
                      onClick={() => isRecording && recordingType === 'audio' ? stopRecording() : startRecording('audio')}
                    >
                      <Mic className={`w-4 h-4 mr-1 ${isRecording && recordingType === 'audio' ? 'animate-pulse' : ''}`} />
                      <span className="hidden xs:inline">
                        {isRecording && recordingType === 'audio'
                          ? (t('needForm.fields.files.stopAudio') || 'Arrêter')
                          : (t('needForm.fields.files.captureAudio') || 'Audio')}
                      </span>
                      <span className="xs:hidden">{isRecording && recordingType === 'audio' ? '⏹' : '🎤'}</span>
                    </button>
                  </div>

                  {/* Prévisualisation vidéo pendant l'enregistrement */}
                  {isRecording && recordingType === 'video' && (
                    <div className="mb-2">
                      <video
                        ref={videoRef}
                        autoPlay
                        muted
                        className="w-full max-w-md rounded-lg border-2 border-primary"
                        style={{ maxHeight: '300px' }}
                      />
                    </div>
                  )}

                  <p className="text-sm text-base-content/70 mt-1">
                    {t('needForm.fields.files.helper')}
                  </p>
                </div>

                {/* File List */}
                {files.length > 0 && (
                  <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 gap-4">
                    {files.map((item, index) => (
                      <div key={index} className="card bg-base-200">
                        <div className="card-body p-4">
                          {item.preview ? (
                            <Image
                              src={item.preview}
                              alt={item.file.name}
                              width={300}
                              height={128}
                              className="w-full h-32 object-cover rounded"
                              unoptimized
                            />
                          ) : (
                            <div className="w-full h-32 bg-base-300 rounded flex items-center justify-center">
                              <FileIcon className="w-8 h-8 text-base-content/50" />
                            </div>
                          )}
                          <p className="text-sm truncate">{item.file.name}</p>
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            className="btn btn-sm btn-error btn-circle absolute top-2 right-2"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="btn btn-ghost"
                  >
                    {t('needForm.buttons.previous')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="btn btn-primary"
                  >
                    {t('needForm.buttons.next')}
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 4: Validation */}
            {step === 4 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                {hasSummaryInput && (
                  <>
                    <div className="alert alert-info">
                      <span>{t('needForm.fields.summary.helper')}</span>
                    </div>
                    <div className="flex flex-col gap-3">
                      <button
                        type="button"
                        className="btn btn-secondary w-full"
                        onClick={generateSummary}
                        disabled={isGeneratingSummary}
                      >
                        {isGeneratingSummary ? t('needForm.fields.summary.generating') : t('needForm.fields.summary.button')}
                      </button>
                      <label className="label">
                        <span className="label-text">{t('needForm.fields.summary.label')}</span>
                      </label>
                      <textarea
                        value={summary}
                        onChange={(e) => setSummary(e.target.value)}
                        className="textarea textarea-bordered w-full h-32"
                        placeholder={t('needForm.fields.summary.placeholder')}
                      />
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <p><strong>{t('needForm.review.email')}:</strong> {formData.email || '-'}</p>
                  {formData.name && <p><strong>{t('needForm.review.name')}:</strong> {formData.name}</p>}
                  {formData.phone &&
                    formData.phone.trim().replace(/^\+\d+/, '').length > 0 && (
                      <p>
                        <strong>{t('needForm.review.phone')}:</strong> {formData.phone}
                      </p>
                    )}
                  <p><strong>{t('needForm.review.problem')}:</strong> {formData.problem || '-'}</p>
                  {files.length > 0 && <p><strong>{t('needForm.review.files', { count: files.length })}</strong></p>}
                </div>

                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="btn btn-ghost"
                  >
                    {t('needForm.buttons.previous')}
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <span className="loading loading-spinner"></span>
                        {t('needForm.buttons.submitting')}
                      </>
                    ) : (
                      t('needForm.buttons.submit')
                    )}
                  </button>
                  {Object.keys(errors).length > 0 && (
                    <div className="alert alert-error mt-4">
                      <span>{t('needForm.alerts.fixErrors')}</span>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </form>
        </div>
      </motion.div>
    </div>
  );
}

