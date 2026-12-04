import { IMAGE_BASE_URL } from '../constants';
import {
  intermediateSchema,
  recipeFormSchema,
  type IntermediateRecipe,
  type RecipeFormData,
  type RecipePageData,
} from './schema';

export const convertPageToForm = ({
  imageUrl: _,
  tags,
  recipeTime = null,
  ...recipe
}: RecipePageData) => {
  const recipeFormData: RecipeFormData = {
    tags: JSON.stringify(tags),
    imageFileList: null,
    cropCoordinates: null,
    recipeTime,
    ...recipe,
  };
  return recipeFormSchema.parse(recipeFormData);
};

// overloads for convertFormDataToRecipe
export function convertFormDataToRecipe(
  formData: FormData,
  options: { optional: true }
): Partial<IntermediateRecipe>;
export function convertFormDataToRecipe(
  formData: FormData,
  options?: { optional?: false }
): IntermediateRecipe;

export function convertFormDataToRecipe(
  formData: FormData,
  { optional = false }: { optional?: boolean } = {}
): RecipePageData | Partial<RecipePageData> {
  const data: Record<string, unknown> = {};
  formData.forEach((value, key) => {
    data[key] = value === 'null' ? null : value;
  });

  if (optional) {
    const validatedData = intermediateSchema.partial().parse(data);
    // Zod 4 applies object defaults for keys that were not submitted.
    // Updates should only write fields that were actually in the form.
    for (const key of Object.keys(validatedData)) {
      if (!(key in data)) {
        delete validatedData[key as keyof typeof validatedData];
      }
    }
    return validatedData;
  }

  const validatedData = intermediateSchema.parse(data);
  return validatedData;
}

export const recipeToFormData = (
  {
    imageFileList,
    cropCoordinates: _cropCoordinates,
    ...serializableData
  }: Partial<RecipeFormData>,
  processedImage?: File
) => {
  const formData = new FormData();

  if ((imageFileList?.length ?? 1) !== 1) {
    throw new TypeError(
      `Expected imageFileList to be of nullish or have length=1. Received length=${imageFileList?.length}`
    );
  }

  if (processedImage) {
    formData.append('image', processedImage);
  } else if (imageFileList?.length === 1) {
    formData.append('image', imageFileList[0]);
  }

  Object.entries(serializableData).forEach(([key, value]) => {
    formData.append(key, value === null ? 'null' : value);
  });
  return formData;
};

export const convertImageUrlToImageId = (imageUrl: string) => {
  return imageUrl.replace(`${IMAGE_BASE_URL}/images/`, '');
};

export const convertRecipeToPromptContext = ({
  title,
  description,
  instructions,
  recipeTime,
}: Omit<RecipePageData, 'author' | 'imageUrl' | 'tags'>) => {
  const time = recipeTime ? `<p class='recipe-time'>${recipeTime}</p>\n` : '';
  const indentedInstructions = instructions
    .split('\n')
    .map((line) => (line.length > 0 ? `  ${line}` : ''))
    .join('\n');
  const output = `<h1 class='title'>${title}</h1>
<h2 class='description'>${description}</h2>
${time}
<div class='recipe-instructions'>
${indentedInstructions}
</div>`;
  return output;
};
