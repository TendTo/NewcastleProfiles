import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const publicationObjectSchema = z
  .object({
    title: z.string(),
    authors: z.string().optional(),
    venue: z.string().optional(),
    year: z.union([z.number(), z.string()]).optional(),
    url: z.string().optional(),
    doi: z.string().optional(),
  })
  .loose();

const locationSchema = z
  .object({
    building: z.string(),
    floor: z.union([z.string(), z.number()]).optional(),
    room: z.union([z.string(), z.number()]).optional(),
    desk: z.union([z.string(), z.number()]).optional(),
  })
  .loose();

const profiles = defineCollection({
  loader: glob({
    pattern: ["**/*.{yaml,yml}", "!**/_*"],
    base: "./profiles",
  }),
  schema: z
    .object({
      // Only mandatory field
      name: z.string().min(1, "A profile must include a name."),

      // Core optional fields from specification
      research_groups: z.union([z.string(), z.array(z.string())]).optional(),
      location: locationSchema.optional(),
      email: z.string().optional(),
      website: z.string().optional(),
      portfolio: z.string().optional(),
      bio: z.string().optional(),
      topic: z.string().optional(),
      publications: z.array(publicationObjectSchema).optional(),
      cv: z.string().optional(),
      profile_picture: z.string().optional(),
      research_interests: z.union([z.array(z.string()), z.string()]).optional(),
      personal_interests: z.union([z.array(z.string()), z.string()]).optional(),

      // Helpful optional academic fields
      pronouns: z.string().optional(),
      school: z.string().optional(),
      cohort: z.union([z.string(), z.number()]).optional(),
      supervisors: z.union([z.string(), z.array(z.string())]).optional(),
      orcid: z.string().optional(),
      github: z.string().optional(),
      scholar: z.string().optional(),
      linkedin: z.string().optional(),
      ithchio: z.string().optional(),
      devpost: z.string().optional(),
      twitter: z.string().optional(),
      mastodon: z.string().optional(),
      facebook: z.string().optional(),
      instagram: z.string().optional(),
    })
    // Allow any additional fields in student YAML files so they can still be displayed, filtered, and sorted
    .loose(),
});

export const collections = { profiles };
