// scripts/api/roboflow.ts

export const detectPlate = async (imageUri: string) => {
  const API_URL = "https://detect.roboflow.com/placa_colombia/7?api_key=rCQprcIa5oO0RPIokRe";

  const formData = new FormData();
  formData.append("file", {
    uri: imageUri,
    type: "image/jpeg",
    name: "photo.jpg",
  } as any);

  const response = await fetch(API_URL, {
    method: "POST",
    body: formData,
  });

  const result = await response.json();
  return result;
};
