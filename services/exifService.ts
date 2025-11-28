import ExifReader from 'exifreader';
import { ImageMetadata } from '../types';

// Helper to convert decimal seconds to fraction (e.g., 0.005 -> 1/200)
function floatToFraction(val: number): string {
  if (val === 0) return '0s';
  if (val >= 0.3) {
      // For longer exposures, keep decimal or integer (e.g., 1.5s, 30s)
      return parseFloat(val.toFixed(1)) + 's';
  }
  
  const denominator = Math.round(1 / val);
  return `1/${denominator}s`;
}

// Helper to parse LensInfo numeric array/string (e.g. "24 70 2.8 2.8") into readable string
function parseLensInfo(info: string | number[]): string {
    if (!info) return '';
    
    // Normalize to array of numbers
    let values: number[] = [];
    if (Array.isArray(info)) {
        values = info;
    } else if (typeof info === 'string') {
        // Handle "24/1 70/1..." or "24 70..."
        values = info.split(/[ ,]+/).map(v => {
            if (v.includes('/')) {
                const [n, d] = v.split('/');
                return parseInt(n) / parseInt(d);
            }
            return parseFloat(v);
        }).filter(n => !isNaN(n));
    }

    if (values.length < 4) return '';

    // Standard structure: [minFocal, maxFocal, minAp, maxAp]
    const [minF, maxF, minAp, maxAp] = values;

    let focal = '';
    if (minF === maxF) {
        focal = `${minF}mm`;
    } else {
        focal = `${minF}-${maxF}mm`;
    }

    let aperture = '';
    if (minAp === maxAp) {
        aperture = `f/${minAp}`;
    } else {
        aperture = `f/${minAp}-${maxAp}`;
    }

    return `${focal} ${aperture}`;
}

export async function extractExifData(file: File): Promise<ImageMetadata> {
  const defaultMeta: ImageMetadata = {
    camera: '',
    lens: '',
    focalLength: '',
    aperture: '',
    shutterSpeed: '',
    iso: '',
    date: '',
  };

  try {
    // Use expanded: true to get nested blocks (tiff, exif, xmp, maker notes, etc.)
    const tags = await ExifReader.load(file, { expanded: true });
    console.log("Deep EXIF Scan:", tags); 

    // Helper to find a tag value across ALL groups
    // This is critical because 'Lens' might be in 'Sony', 'Canon', 'Nikon' groups, not just 'exif'
    const findTagValue = (names: string[]): string | undefined => {
      const allGroups = Object.keys(tags);
      
      for (const groupName of allGroups) {
        if (groupName === 'Thumbnail') continue; // Skip thumbnail data
        
        // @ts-ignore
        const group = tags[groupName];
        if (!group || typeof group !== 'object') continue;

        for (const name of names) {
          if (name in group) {
            const tag = group[name];
            
            // 1. Try Description (Human readable)
            if (tag && tag.description && typeof tag.description === 'string' && tag.description !== 'undefined') {
                 if (tag.description.trim().length > 0) return tag.description;
            }
            
            // 2. Try Value (Raw data, useful for simple strings/numbers)
            if (tag && tag.value !== undefined && tag.value !== null) {
                 const str = tag.value.toString();
                 if (str.trim().length > 0 && str !== 'undefined') return str;
            }
          }
        }
      }
      return undefined;
    };

    // --- Camera Make & Model ---
    let make = findTagValue(['Make']);
    let model = findTagValue(['Model']);
    
    let camera = model || '';

    if (make && model) {
        const makeLower = make.toLowerCase();
        const modelLower = model.toLowerCase();
        // Avoid "Canon Canon EOS R5"
        if (!modelLower.includes(makeLower)) {
            camera = `${make} ${model}`;
        }
    }
    
    // Clean up common noise in camera names
    camera = camera
      .replace(/ CORPORATION/i, '')
      .replace(/ CO\., LTD\./i, '')
      .replace(/ INC\./i, '')
      .trim();


    // --- Lens ---
    // Search order: Explicit names -> Generic names -> IDs -> Info arrays
    let lens = findTagValue(['LensModel', 'Lens', 'LensType', 'LensSpec']);
    
    // Fallback: Check LensID if it looks like text (sometimes Sony puts text in LensID description)
    if (!lens) {
        const lensId = findTagValue(['LensID']);
        if (lensId && /[a-zA-Z]/.test(lensId)) {
            lens = lensId;
        }
    }
    
    // Fallback: Parse numeric LensInfo (common in standard EXIF if specific MakerNote is missing)
    if (!lens || lens.match(/^\d+$/)) { 
        const lensInfo = findTagValue(['LensInfo', 'LensInfoExif']);
        if (lensInfo) {
            const parsed = parseLensInfo(lensInfo);
            if (parsed) lens = parsed;
        }
    }


    // --- Focal Length ---
    let focalRaw = findTagValue(['FocalLengthIn35mmFilm', 'FocalLength', 'FocalLength35efl']);
    let focal = '';
    if (focalRaw) {
        const val = parseFloat(focalRaw);
        if (!isNaN(val)) {
            focal = `${Math.round(val)}mm`;
        } else if (!focalRaw.toLowerCase().includes('mm')) {
             focal = `${focalRaw}mm`;
        } else {
            focal = focalRaw;
        }
    }


    // --- Aperture ---
    // FNumber is standard, ApertureValue is APEX
    let apertureRaw = findTagValue(['FNumber', 'ApertureValue']);
    let aperture = '';
    if (apertureRaw) {
        const val = parseFloat(apertureRaw);
        if (!isNaN(val)) {
            // Round to 1 decimal place (e.g. 1.8) but avoid 4.0 -> 4
            const rounded = Math.round(val * 10) / 10;
            aperture = `f/${rounded}`;
        } else {
            aperture = apertureRaw.toLowerCase().startsWith('f') ? apertureRaw : `f/${apertureRaw}`;
        }
    }


    // --- Shutter Speed ---
    let shutterRaw = findTagValue(['ExposureTime', 'ShutterSpeedValue']);
    let shutterSpeed = '';
    if (shutterRaw) {
        const val = parseFloat(shutterRaw);
        if (!isNaN(val) && val < 1 && val > 0 && !shutterRaw.includes('/')) {
            shutterSpeed = floatToFraction(val);
        } else if (!isNaN(val)) {
             shutterSpeed = `${val}s`;
        } else {
             shutterSpeed = shutterRaw.includes('/') && !shutterRaw.endsWith('s') ? `${shutterRaw}s` : shutterRaw;
        }
    }


    // --- ISO ---
    let isoRaw = findTagValue(['ISOSpeedRatings', 'ISO', 'PhotographicSensitivity']);
    let iso = '';
    if (isoRaw) {
        const match = isoRaw.match(/\d+/);
        if (match) {
            iso = `ISO ${match[0]}`;
        } else {
            iso = `ISO ${isoRaw}`;
        }
    }


    // --- Date ---
    let dateStr = findTagValue(['DateTimeOriginal', 'CreateDate', 'DateTime', 'SubSecDateTimeOriginal']);
    let date = '';
    if (dateStr) {
        // "2023:10:25 14:30:00" -> "2023-10-25"
        const match = dateStr.match(/(\d{4})[:/-](\d{2})[:/-](\d{2})/);
        if (match) {
            date = `${match[1]}-${match[2]}-${match[3]}`;
        } else {
             const d = new Date(dateStr);
             if (!isNaN(d.getTime())) {
                date = d.toISOString().split('T')[0];
             }
        }
    }

    return {
      camera: camera,
      lens: lens || '',
      focalLength: focal,
      aperture: aperture,
      shutterSpeed: shutterSpeed,
      iso: iso,
      date: date,
    };

  } catch (error) {
    console.warn("EXIF extraction error:", error);
    return defaultMeta;
  }
}