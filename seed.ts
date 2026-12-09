import { db } from "@/db";
import { categories, forums, posts, threads } from "@/db/schema";
import { count } from "drizzle-orm";

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = seed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function seed() {
  const [{ value }] = await db.select({ value: count() }).from(categories);
  if (Number(value) > 0) return;

  await db.transaction(async (tx) => {
    const [welcome, news, subgenres, releases, diy] = await tx
      .insert(categories)
      .values([
        {
          name: "Welcome Pit",
          slug: "welcome-pit",
          description: "Start here, read the rules, and introduce yourself.",
          sortOrder: 1,
        },
        {
          name: "Punk News & Scene Reports",
          slug: "punk-news-scene-reports",
          description: "What's happening in punk right now — and what went down last night.",
          sortOrder: 2,
        },
        {
          name: "Subgenres & Scenes",
          slug: "subgenres-scenes",
          description: "From '77 to now, every corner of the punk universe.",
          sortOrder: 3,
        },
        {
          name: "Releases & Collections",
          slug: "releases-collections",
          description: "New drops, classic records, pressings, and recommendations.",
          sortOrder: 4,
        },
        {
          name: "DIY Zone",
          slug: "diy-zone",
          description: "Gear, zines, art, and shameless self-promotion done right.",
          sortOrder: 5,
        },
      ])
      .returning();

    const insertedForums = await tx
      .insert(forums)
      .values([
        { categoryId: welcome.id, name: "Introductions", slug: "introductions", description: "New to PunkVault? Say hi and tell us what you're spinning.", sortOrder: 1 },
        { categoryId: welcome.id, name: "Rules & Announcements", slug: "rules-announcements", description: "Site rules, updates, and important notices from the crew.", sortOrder: 2 },
        { categoryId: welcome.id, name: "Feedback & Suggestions", slug: "feedback-suggestions", description: "Help us make PunkVault louder, faster, and better.", sortOrder: 3 },

        { categoryId: news.id, name: "Punk News", slug: "punk-news", description: "Band announcements, label news, festivals, and scene updates.", sortOrder: 1 },
        { categoryId: news.id, name: "Tour & Show Reports", slug: "tour-show-reports", description: "Gig reviews, setlists, floor stories, and upcoming tours.", sortOrder: 2 },
        { categoryId: news.id, name: "Interviews & Oral History", slug: "interviews-oral-history", description: "Conversations, documentaries, and stories from the underground.", sortOrder: 3 },

        { categoryId: subgenres.id, name: "Classic '77 & Proto-Punk", slug: "classic-proto-punk", description: "Ramones, Pistols, Clash, Stooges, and the roots of it all.", sortOrder: 1 },
        { categoryId: subgenres.id, name: "Hardcore & Thrash", slug: "hardcore-thrash", description: "Fast, furious, and louder than everything else.", sortOrder: 2 },
        { categoryId: subgenres.id, name: "Pop-Punk & Skate Punk", slug: "pop-punk-skate-punk", description: "Hooks, speed, and singalongs from basements to big stages.", sortOrder: 3 },
        { categoryId: subgenres.id, name: "Post-Punk & New Wave", slug: "post-punk-new-wave", description: "Artier edges, darker moods, and angular guitars.", sortOrder: 4 },
        { categoryId: subgenres.id, name: "Anarcho, Crust & D-Beat", slug: "anarcho-crust-dbeat", description: "Raw politics, rawer production, relentless drums.", sortOrder: 5 },
        { categoryId: subgenres.id, name: "International Scenes", slug: "international-scenes", description: "Punk is global — share scenes from around the world.", sortOrder: 6 },

        { categoryId: releases.id, name: "New Releases", slug: "new-releases", description: "Fresh albums, EPs, and singles worth your ears.", sortOrder: 1 },
        { categoryId: releases.id, name: "Classic Albums", slug: "classic-albums", description: "The records that built the scene. Revisit and debate.", sortOrder: 2 },
        { categoryId: releases.id, name: "Vinyl, CDs & Cassettes", slug: "vinyl-cds-cassettes", description: "Pressings, variants, collections, and care tips.", sortOrder: 3 },
        { categoryId: releases.id, name: "Demos & Rare Finds", slug: "demos-rare-finds", description: "Obscure gems, demo tapes, and forgotten B-sides (discussion only).", sortOrder: 4 },
        { categoryId: releases.id, name: "Playlists & Recommendations", slug: "playlists-recommendations", description: "Share playlists, mixes, and 'if you like X, try Y' threads.", sortOrder: 5 },

        { categoryId: diy.id, name: "Gear & Tone", slug: "gear-tone", description: "Guitars, pedals, amps, drums, and getting that sound.", sortOrder: 1 },
        { categoryId: diy.id, name: "Zines, Art & Flyers", slug: "zines-art-flyers", description: "Cut-and-paste culture, poster art, and design.", sortOrder: 2 },
        { categoryId: diy.id, name: "Promote Your Band", slug: "promote-your-band", description: "Share your music, shows, and projects (no spam).", sortOrder: 3 },
        { categoryId: diy.id, name: "Off-Topic Mosh Pit", slug: "off-topic-mosh-pit", description: "Anything not strictly punk — but keep it respectful.", sortOrder: 4 },
      ])
      .returning();

    const bySlug = Object.fromEntries(insertedForums.map((f) => [f.slug, f]));
    const now = Date.now();
    const ago = (mins: number) => new Date(now - mins * 60 * 1000);

    const threadSeed: Array<{
      forumSlug: string;
      title: string;
      authorName: string;
      isPinned?: boolean;
      viewCount: number;
      createdAt: Date;
      updatedAt: Date;
      posts: Array<{ authorName: string; content: string; createdAt: Date }>;
    }> = [
      {
        forumSlug: "rules-announcements",
        title: "Welcome to PunkVault — Read Before Posting",
        authorName: "mod_safety_pin",
        isPinned: true,
        viewCount: 8421,
        createdAt: ago(60 * 24 * 30),
        updatedAt: ago(60 * 24 * 2),
        posts: [
          { authorName: "mod_safety_pin", content: "Welcome to PunkVault.\n\n1. Be respectful — argue about bands, not people.\n2. No piracy links or requests. Talk about releases, history, and where to support artists legally.\n3. No hate speech, harassment, or bigotry. This pit is for everyone.\n4. Self-promo is welcome in 'Promote Your Band' — don't spam other boards.\n5. Use clear thread titles so others can find the good stuff.\n\nNow go make some noise.", createdAt: ago(60 * 24 * 30) },
          { authorName: "ratchet_riot", content: "Stoked this place exists. The design is sick — way easier to read than old forums.", createdAt: ago(60 * 24 * 2) },
        ],
      },
      {
        forumSlug: "introductions",
        title: "Introduce yourself: what got you into punk?",
        authorName: "vinyl_veins",
        isPinned: true,
        viewCount: 3120,
        createdAt: ago(60 * 24 * 14),
        updatedAt: ago(25),
        posts: [
          { authorName: "vinyl_veins", content: "I'll start: found a scratched copy of London Calling in my uncle's garage at 13 and never recovered. What was your gateway record or show?", createdAt: ago(60 * 24 * 14) },
          { authorName: "basement_kid", content: "First local hardcore show in a VFW hall. Earplugs fell out, life changed. Been chasing that feeling since.", createdAt: ago(60 * 5) },
          { authorName: "static_siren", content: "Bikini Kill on a mixtape a friend made me in high school. Opened the door to riot grrrl and never looked back.", createdAt: ago(25) },
        ],
      },
      {
        forumSlug: "punk-news",
        title: "2026 festival season rumors & confirmed lineups",
        authorName: "scene_report",
        viewCount: 2144,
        createdAt: ago(60 * 24 * 3),
        updatedAt: ago(42),
        posts: [
          { authorName: "scene_report", content: "Drop confirmed lineups, credible rumors, and the small fests that always punch above their weight. Which ones are worth the trip this year?", createdAt: ago(60 * 24 * 3) },
          { authorName: "gutter_poet", content: "Keeping an eye on the smaller DIY fests — the mixed bills have been way more interesting than the legacy-heavy lineups lately.", createdAt: ago(42) },
        ],
      },
      {
        forumSlug: "tour-show-reports",
        title: "Last night's basement show report thread",
        authorName: "feedback_frank",
        viewCount: 987,
        createdAt: ago(60 * 18),
        updatedAt: ago(70),
        posts: [
          { authorName: "feedback_frank", content: "Sweatiest room of the year so far. Three bands, one working mic, zero barricade, ten out of ten. Post your recent show reports here.", createdAt: ago(60 * 18) },
          { authorName: "crash_cymbal", content: "Caught a benefit gig last weekend — packed room, great energy, and the opener absolutely ripped. Love when locals steal the night.", createdAt: ago(70) },
        ],
      },
      {
        forumSlug: "hardcore-thrash",
        title: "Essential hardcore albums for someone coming from pop-punk?",
        authorName: "melody_mosh",
        viewCount: 1560,
        createdAt: ago(60 * 24 * 5),
        updatedAt: ago(95),
        posts: [
          { authorName: "melody_mosh", content: "I grew up on Blink/Descendents/early Green Day and want to dig deeper into hardcore. Where should I start without getting overwhelmed?", createdAt: ago(60 * 24 * 5) },
          { authorName: "pit_medic", content: "Start with Minor Threat's Complete Discography, Bad Brains' s/t (ROIR), and Black Flag's Damaged. Then branch into Gorilla Biscuits and Youth of Today if you like the melodic edge.", createdAt: ago(60 * 20) },
          { authorName: "two_step", content: "Seconding Bad Brains. Also check out Kid Dynamite for that bridge between melody and speed — super accessible entry point.", createdAt: ago(95) },
        ],
      },
      {
        forumSlug: "post-punk-new-wave",
        title: "Post-punk records that still sound futuristic",
        authorName: "coldwave_cass",
        viewCount: 1203,
        createdAt: ago(60 * 24 * 7),
        updatedAt: ago(180),
        posts: [
          { authorName: "coldwave_cass", content: "Wire's Chairs Missing and Talking Heads' Fear of Music still feel like they're from next week. What else belongs in that 'how is this so old?' category?", createdAt: ago(60 * 24 * 7) },
          { authorName: "angular_al", content: "Gang of Four — Entertainment! The guitar tone and rhythms are still wild. Also PIL's Metal Box if you want truly strange.", createdAt: ago(180) },
        ],
      },
      {
        forumSlug: "new-releases",
        title: "Weekly new releases check-in",
        authorName: "fresh_pressing",
        isPinned: true,
        viewCount: 2765,
        createdAt: ago(60 * 24 * 10),
        updatedAt: ago(15),
        posts: [
          { authorName: "fresh_pressing", content: "What came out this week that people should actually hear? One pick per post, tell us why it rules.", createdAt: ago(60 * 24 * 10) },
          { authorName: "needle_drop", content: "Been looping a new hardcore EP all morning — short, mean, and surprisingly catchy. Love when bands don't overstay their welcome.", createdAt: ago(15) },
        ],
      },
      {
        forumSlug: "classic-albums",
        title: "Is 'Raw Power' the most influential punk record ever?",
        authorName: "iggy_popcorn",
        viewCount: 3310,
        createdAt: ago(60 * 24 * 20),
        updatedAt: ago(300),
        posts: [
          { authorName: "iggy_popcorn", content: "I know, impossible question. But the DNA of Raw Power shows up everywhere — hardcore, garage revival, even metal. What's your case for or against?", createdAt: ago(60 * 24 * 20) },
          { authorName: "history_hound", content: "Hard to top its influence, but I'd argue the first Ramones record shaped the *form* of punk more directly. Raw Power shaped the *attitude*.", createdAt: ago(300) },
        ],
      },
      {
        forumSlug: "vinyl-cds-cassettes",
        title: "Show off your latest pickup (no prices, just vibes)",
        authorName: "crate_digger",
        viewCount: 1890,
        createdAt: ago(60 * 24 * 6),
        updatedAt: ago(55),
        posts: [
          { authorName: "crate_digger", content: "Found a clean used copy of a local comp from the 90s at a thrift shop today. What have you picked up recently?", createdAt: ago(60 * 24 * 6) },
          { authorName: "tape_hiss", content: "Grabbed a cassette reissue of a favorite EP. Something about punk on tape just feels right.", createdAt: ago(55) },
        ],
      },
      {
        forumSlug: "gear-tone",
        title: "Budget rig for filthy punk guitar tone?",
        authorName: "three_chords",
        viewCount: 1422,
        createdAt: ago(60 * 24 * 4),
        updatedAt: ago(110),
        posts: [
          { authorName: "three_chords", content: "Looking to put together a loud, nasty practice rig without selling a kidney. What's the best bang-for-buck setup you've used?", createdAt: ago(60 * 24 * 4) },
          { authorName: "amp_stack_attack", content: "Used solid-state amp + a good distortion pedal gets you 90% there. Spend on the pedal, save on the amp, and replace strings more often than you think.", createdAt: ago(110) },
        ],
      },
      {
        forumSlug: "promote-your-band",
        title: "Share your band: one link, one paragraph",
        authorName: "diy_diehard",
        isPinned: true,
        viewCount: 4021,
        createdAt: ago(60 * 24 * 12),
        updatedAt: ago(33),
        posts: [
          { authorName: "diy_diehard", content: "Drop your band/project with a short description and where people can listen/support you (Bandcamp, official site, etc.). Keep it to one post per band and update it instead of reposting.", createdAt: ago(60 * 24 * 12) },
          { authorName: "noisy_neighbors", content: "We're a three-piece garage punk band from the Midwest — fast songs about dead-end jobs and broken vans. You can find our EP on Bandcamp.", createdAt: ago(33) },
        ],
      },
      {
        forumSlug: "zines-art-flyers",
        title: "Flyer design tips for readable show posters",
        authorName: "xerox_xena",
        viewCount: 764,
        createdAt: ago(60 * 24 * 8),
        updatedAt: ago(210),
        posts: [
          { authorName: "xerox_xena", content: "Love chaotic flyer art, but if nobody can read the date/venue it's not doing its job. What's your balance between style and clarity?", createdAt: ago(60 * 24 * 8) },
          { authorName: "glue_stick", content: "Hierarchy: bands first, date/time/venue second, everything else can go wild. High contrast photocopies hide a lot of sins too.", createdAt: ago(210) },
        ],
      },
    ];

    for (const t of threadSeed) {
      const forum = bySlug[t.forumSlug];
      if (!forum) continue;
      const [insertedThread] = await tx
        .insert(threads)
        .values({
          forumId: forum.id,
          title: t.title,
          authorName: t.authorName,
          isPinned: t.isPinned ?? false,
          viewCount: t.viewCount,
          createdAt: t.createdAt,
          updatedAt: t.updatedAt,
        })
        .returning();

      await tx.insert(posts).values(
        t.posts.map((p, idx) => ({
          threadId: insertedThread.id,
          authorName: p.authorName,
          content: p.content,
          isOriginalPost: idx === 0,
          createdAt: p.createdAt,
        }))
      );
    }
  });
}