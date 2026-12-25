export interface PosePicture {
  file: string
  creator: string
  license: string
  licenseUrl: string
  sourceUrl: string
}

/** Openly licensed pictures in public/yoga, resized. Poses not listed show an icon. */
export const PICTURES: Partial<Record<string, PosePicture>> = {
  "cat-cow": { file: "cat-cow.jpg", creator: "Mary O'Neill", license: "Public domain", licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/", sourceUrl: "https://commons.wikimedia.org/wiki/File:Yoga_at_Your_Park_-_Bidalasana.jpg" },
  "tadasana": { file: "tadasana.jpg", creator: "Kennguru", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Tadasana_Yoga-Asana_Nina-Mel.jpg" },
  "utkatasana": { file: "utkatasana.jpg", creator: "Kennguru", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Utkatasana_Yoga-Asana_Nina-Mel.jpg" },
  "virabhadrasana-1": { file: "virabhadrasana-1.jpg", creator: "Lilianwhite", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Rocket-yoga-01-1200px.jpg" },
  "virabhadrasana-2": { file: "virabhadrasana-2.jpg", creator: "lululemon athletica", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Virabhadrasana_II_-_Warrior_II_Pose.jpg" },
  "parsvakonasana": { file: "parsvakonasana.jpg", creator: "Kennguru", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Utthita-Parshvakonasana_Yoga-Asana_Nina-Mel.jpg" },
  "vrikshasana": { file: "vrikshasana.jpg", creator: "U.S. Fleet Forces Command", license: "Public domain", licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/", sourceUrl: "https://www.flickr.com/photos/140191733@N05/41534623324" },
  "garudasana": { file: "garudasana.jpg", creator: "lululemon athletica", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Garu%E1%B8%8D%C4%81sana_-_Eagle_Pose_2_in_side_view.jpg" },
  "natarajasana": { file: "natarajasana.jpg", creator: "Kennguru", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Natarajasana_Yoga-Asana_Nina-Mel.jpg" },
  "bhujangasana": { file: "bhujangasana.jpg", creator: "Kennguru", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Bhujangasana_Yoga-Asana_Nina-Mel.jpg" },
  "salabhasana": { file: "salabhasana.jpg", creator: "Nikiwiki242", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Salabhasana_(cropped).jpg" },
  "dhanurasana": { file: "dhanurasana.jpg", creator: "Joseph RENGER", license: "CC BY-SA 3.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Dhanurasana.jpg" },
  "setu-bandhasana": { file: "setu-bandhasana.jpg", creator: "Rutvi Bhimani", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Setubandhasan.jpg" },
  "ustrasana": { file: "ustrasana.jpg", creator: "lululemon athletica", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Ustrasana_-_Camel_Pose.jpg" },
  "uttanasana": { file: "uttanasana.jpg", creator: "Yogini Asha", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Uttanasana...jpg" },
  "adho-mukha-svanasana": { file: "adho-mukha-svanasana.jpg", creator: "Joshua Tree National Park", license: "Public domain", licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/", sourceUrl: "https://www.flickr.com/photos/115357548@N08/50696210552" },
  "balasana": { file: "balasana.jpg", creator: "Joshua Tree National Park", license: "Public domain", licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/", sourceUrl: "https://www.flickr.com/photos/115357548@N08/50696199372" },
  "baddha-konasana": { file: "baddha-konasana.jpg", creator: "Nicholas_T", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/", sourceUrl: "https://www.flickr.com/photos/14922165@N00/49927866068" },
  "vajrasana": { file: "vajrasana.jpg", creator: "Biswarup Ganguly", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:S_Selvaraj_in_Vajrasana_-_Kolkata_2017-06-21_2406.JPG" },
  "eka-pada-rajakapotasana": { file: "eka-pada-rajakapotasana.jpg", creator: "lululemon athletica", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Eka_Pada_Rajakapotasana_-_One_Legged_Royal_Pigeon_Pose.jpg" },
  "ardha-matsyendrasana": { file: "ardha-matsyendrasana.jpg", creator: "Kennguru", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Ardha-Matsyendrasana_Yoga-Asana_Nina-Mel.jpg" },
  "supta-matsyendrasana": { file: "supta-matsyendrasana.jpg", creator: "Yoga Visualizer project", license: "MIT", licenseUrl: "", sourceUrl: "https://github.com/sokareem/yoga-visualizer" },
  "viparita-karani": { file: "viparita-karani.jpg", creator: "Kennguru", license: "CC BY 3.0", licenseUrl: "https://creativecommons.org/licenses/by/3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Viparita-Karani_Yoga-Asana_Nina-Mel.jpg" },
  "sarvangasana": { file: "sarvangasana.jpg", creator: "Robin Lambrecht", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Sarvangasana,_Julija_Zora_Mazover,_2022.jpg" },
  "shavasana": { file: "shavasana.jpg", creator: "Alintoft", license: "Public domain", licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/", sourceUrl: "https://commons.wikimedia.org/wiki/File:Helen_yoga2.jpg" },
  "trikonasana": { file: "trikonasana.svg", creator: "Alexandre C. (Yoga API)", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/", sourceUrl: "https://github.com/alexcumplido/yoga-api" },
  "paschimottanasana": { file: "paschimottanasana.svg", creator: "Alexandre C. (Yoga API)", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/", sourceUrl: "https://github.com/alexcumplido/yoga-api" },
}
