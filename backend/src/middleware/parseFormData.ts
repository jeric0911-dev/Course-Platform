import { Request, Response, NextFunction } from 'express';

// Middleware to parse array fields from form data
export const parseFormDataArrays = (req: Request, res: Response, next: NextFunction) => {
  if (req.body) {
    // Parse array fields that come as tags[0], tags[1], etc.
    const arrayFields = ['tags', 'prerequisites', 'learningObjectives'];

    arrayFields.forEach(field => {
      const arrayData: string[] = [];
      let index = 0;

      // Look for fields like tags[0], tags[1], etc.
      while (req.body[`${field}[${index}]`] !== undefined) {
        arrayData.push(req.body[`${field}[${index}]`]);
        delete req.body[`${field}[${index}]`]; // Remove the indexed field
        index++;
      }

      // If we found array data, set it
      if (arrayData.length > 0) {
        req.body[field] = arrayData;
      }
    });

    console.log('Parsed form data arrays:', {
      tags: req.body.tags,
      prerequisites: req.body.prerequisites,
      learningObjectives: req.body.learningObjectives
    });
  }

  next();
};

export default parseFormDataArrays;
