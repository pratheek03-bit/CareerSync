
import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "npm:@supabase/server@1";

const GEMINI_MODEL = "gemini-3.8-flash";

const responseSchema = {
  type: "OBJECT",
  properties: {
    phases: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          phaseLabel: { type: "STRING" },
          title: { type: "STRING" },
          recommendedNote: { type: "STRING" },
          estimatedHours: { type: "INTEGER" },
          tasks: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                label: { type: "STRING" },
              },
              required: ["label"],
            },
          },
        },
        required: [
          "phaseLabel",
          "title",
          "recommendedNote",
          "estimatedHours",
          "tasks",
        ],
      },
    },
  },
  required: ["phases"],
};

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    try {
      if (req.method !== "POST") {
        return Response.json(
          { error: "Method not allowed." },
          { status: 405 },
        );
      }

      const userId = ctx.userClaims?.id;

      if (!userId) {
        return Response.json(
          { error: "Authentication required." },
          { status: 401 },
        );
      }

      const { data: profile, error: profileError } = await ctx.supabase
        .from("profiles")
        .select("role")
        .eq("id", userId)
        .maybeSingle();

      if (profileError || profile?.role !== "candidate") {
        return Response.json(
          { error: "Only candidates can generate roadmaps." },
          { status: 403 },
        );
      }

      const body = await req.json();

      const targetRole = String(body.targetRole ?? "").trim();
      const currentSkills = String(body.currentSkills ?? "").trim();
      const timeline = String(body.timeline ?? "").trim();

      if (
        !targetRole ||
        !currentSkills ||
        !timeline ||
        targetRole.length > 150 ||
        currentSkills.length > 1000 ||
        timeline.length > 100
      ) {
        return Response.json(
          { error: "Please provide valid roadmap details." },
          { status: 400 },
        );
      }

      const apiKey = Deno.env.get("GEMINI_API_KEY");

      if (!apiKey) {
        console.error("GEMINI_API_KEY is not configured.");

        return Response.json(
          { error: "AI service is not configured." },
          { status: 500 },
        );
      }

      const prompt = `
You are an expert AI career mentor and technical learning architect.

Create a practical, realistic career roadmap using the information below.

TARGET ROLE:
${targetRole}

CURRENT SKILLS:
${currentSkills}

AVAILABLE TIMELINE:
${timeline}

REQUIREMENTS:
1. Create between 3 and 8 sequential learning phases.
2. Each phase must have between 1 and 20 actionable tasks.
3. Tasks must be specific, measurable and achievable.
4. Arrange topics in logical prerequisite order.
5. Include practical projects and implementation work.
6. Prioritize industry-relevant skills for the target role.
7. Avoid generic advice and unnecessary filler.
8. Estimate realistic learning hours for each phase.
9. Keep the entire roadmap achievable within the stated timeline.
10. Do not claim that completing the roadmap guarantees employment.

Return only the structured JSON requested.
`;

      const geminiResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: prompt }],
              },
            ],
            generationConfig: {
              responseMimeType: "application/json",
              responseSchema,
              temperature: 0.4,
              maxOutputTokens: 12000,
            },
          }),
        },
      );

      if (!geminiResponse.ok) {
        const errorText = await geminiResponse.text();

        console.error("Gemini API error:", errorText);

        return Response.json(
          { error: "AI roadmap generation failed." },
          { status: 502 },
        );
      }

      const geminiData = await geminiResponse.json();

      const generatedText =
        geminiData.candidates?.[0]?.content?.parts
          ?.map((part: { text?: string }) => part.text ?? "")
          .join("");

      if (!generatedText) {
        throw new Error("Gemini returned an empty response.");
      }

      const generatedRoadmap = JSON.parse(generatedText);

      const phases = generatedRoadmap.phases;

      if (
        !Array.isArray(phases) ||
        phases.length < 3 ||
        phases.length > 8
      ) {
        throw new Error("Generated roadmap has an invalid phase count.");
      }

      for (const phase of phases) {
        if (
          typeof phase.phaseLabel !== "string" ||
          typeof phase.title !== "string" ||
          typeof phase.recommendedNote !== "string" ||
          !Number.isInteger(phase.estimatedHours) ||
          phase.estimatedHours < 1 ||
          phase.estimatedHours > 1000 ||
          !Array.isArray(phase.tasks) ||
          phase.tasks.length < 1 ||
          phase.tasks.length > 20
        ) {
          throw new Error("Generated roadmap contains an invalid phase.");
        }

        for (const task of phase.tasks) {
          if (
            typeof task.label !== "string" ||
            !task.label.trim() ||
            task.label.length > 300
          ) {
            throw new Error("Generated roadmap contains an invalid task.");
          }
        }
      }

      const { data: roadmapId, error: saveError } =
        await ctx.supabase.rpc("save_candidate_roadmap", {
          p_target_role: targetRole,
          p_current_skills: currentSkills,
          p_timeline: timeline,
          p_phases: phases,
        });

      if (saveError) {
        console.error("Roadmap database error:", saveError);

        return Response.json(
          { error: "Unable to save the generated roadmap." },
          { status: 500 },
        );
      }

      return Response.json({
        success: true,
        roadmapId,
        targetRole,
        currentSkills,
        timeline,
        phases,
      });
    } catch (error) {
      console.error("Roadmap function error:", error);

      return Response.json(
        { error: "Something went wrong while generating your roadmap." },
        { status: 500 },
      );
    }
  }),
};
