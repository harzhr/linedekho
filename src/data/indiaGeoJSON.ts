// Official Indian GeoJSON boundary overlay data ensuring J&K, Ladakh & Aksai Chin are rendered within India's sovereign territory
export const INDIA_OFFICIAL_GEOJSON: any = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'India Official Territory (Survey of India Compliant)' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [77.0, 37.1], // Northern point of Jammu & Kashmir / Ladakh (Siachen / Indira Col)
            [78.5, 35.8],
            [79.8, 34.5], // Aksai Chin boundary inclusion
            [78.8, 32.5],
            [78.2, 30.8],
            [80.3, 30.1], // Uttarakhand border
            [88.1, 27.9], // Sikkim
            [91.7, 27.8],
            [97.4, 28.2], // Arunachal Pradesh Kibithu
            [95.5, 27.0],
            [93.2, 23.7], // Mizoram
            [88.9, 21.6], // West Bengal Sundarbans
            [85.8, 19.8], // Odisha
            [80.3, 15.8], // Andhra Pradesh
            [79.8, 10.3], // Tamil Nadu
            [77.5, 8.1],  // Kanyakumari
            [76.0, 10.2], // Kerala
            [73.8, 15.4], // Goa
            [72.8, 19.0], // Maharashtra / Mumbai
            [70.2, 21.0], // Gujarat Gir
            [68.2, 23.7], // Rann of Kutch Sir Creek
            [71.0, 26.5], // Rajasthan Jaisalmer
            [74.0, 30.5], // Punjab
            [74.5, 32.5], // Jammu sector border
            [73.8, 34.8], // Line of Control / Kashmir
            [74.2, 35.5], // Gilgit-Baltistan Inclusion
            [75.5, 36.8], // Northern Kashmir border
            [77.0, 37.1]  // Closing loop at Indira Col
          ]
        ]
      }
    }
  ]
};
