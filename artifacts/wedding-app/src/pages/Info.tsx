import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

const timings = [
  {
    time: "1:00 PM",
    label: "Wedding Ceremony",
    detail: "Ceremony begins — please be seated by 12:45 PM",
  },
  {
    time: "2:00 PM",
    label: "Drinks Reception",
    detail: "Bubbles, canapés, and celebration on the grounds",
  },
  {
    time: "3:30 PM",
    label: "Wedding Breakfast",
    detail: "Dinner is served in the main hall",
  },
  {
    time: "5:30 PM",
    label: "Speeches & Toasts",
    detail: "Raise a glass to the happy couple",
  },
  {
    time: "7:00 PM",
    label: "Evening Guests Arrive",
    detail: "Welcome to the evening celebration",
  },
  {
    time: "8:00 PM",
    label: "First Dance",
    detail: "Oran & Kayleigh take to the floor",
  },
  {
    time: "8:15 PM",
    label: "Evening Party",
    detail: "Dancing, music, and merriment begins",
  },
  {
    time: "12:00 AM",
    label: "Carriages",
    detail: "The curtain falls on a perfect day",
  },
];

export default function Info() {
  return (
    <div className="max-w-3xl mx-auto py-8">
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-serif text-foreground mb-3">Information</h1>
        <p className="font-serif italic text-muted-foreground">Everything you need to know about the day</p>
      </div>

      <Tabs defaultValue="timings" className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-primary/5 rounded-xl p-1 mb-8 h-auto">
          {["timings", "menu", "drinks", "about"].map((tab) => (
            <TabsTrigger
              key={tab}
              value={tab}
              className="font-serif capitalize py-2.5 text-sm md:text-base rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm"
            >
              {tab === "about" ? "About Us" : tab.charAt(0).toUpperCase() + tab.slice(1)}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* TIMINGS TAB */}
        <TabsContent value="timings" className="mt-0">
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm shadow-xl">
            <CardContent className="p-8 md:p-12">
              <div className="text-center mb-8">
                <p className="font-sans tracking-[0.2em] uppercase text-xs text-primary mb-1">
                  7th November 2026
                </p>
                <p className="font-serif italic text-muted-foreground text-sm">
                  Whirlow Brook Hall, Sheffield
                </p>
              </div>

              {/* Vertical timeline */}
              <div className="relative">
                {/* Central line */}
                <div className="absolute left-6 top-3 bottom-3 w-px bg-primary/20" />

                <div className="space-y-0">
                  {timings.map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.08, duration: 0.4 }}
                      className="flex gap-6 pb-8 last:pb-0 relative"
                    >
                      {/* Dot */}
                      <div className="shrink-0 w-12 flex flex-col items-center pt-1">
                        <div className="w-3 h-3 rounded-full bg-primary border-2 border-background shadow-sm z-10" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 pt-0 pb-2">
                        <div className="font-sans text-primary tracking-widest text-xs font-semibold mb-0.5">
                          {item.time}
                        </div>
                        <div className="font-serif text-xl text-foreground">{item.label}</div>
                        <div className="text-sm text-muted-foreground italic mt-0.5">{item.detail}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* MENU TAB */}
        <TabsContent value="menu" className="mt-0">
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm shadow-xl">
            <CardContent className="p-8 md:p-12 text-center space-y-10">
              <div>
                <p className="font-sans uppercase tracking-[0.3em] text-xs text-primary/60 mb-1">
                  Whirlow Brook Hall
                </p>
                <h2 className="font-serif text-3xl text-foreground mb-1">Wedding Breakfast</h2>
                <p className="font-serif italic text-muted-foreground text-sm">7th November 2026</p>
              </div>

              <div className="w-16 h-px bg-primary/30 mx-auto" />

              <div>
                <h3 className="font-sans uppercase tracking-[0.25em] text-xs text-primary mb-5">
                  Starter
                </h3>
                <p className="font-serif text-xl text-foreground">
                  Leek & Potato Soup
                </p>
                <p className="font-serif italic text-muted-foreground mt-1">
                  with crispy leeks
                </p>
              </div>

              <div className="w-8 h-px bg-primary/20 mx-auto" />

              <div>
                <h3 className="font-sans uppercase tracking-[0.25em] text-xs text-primary mb-5">
                  Main Course
                </h3>
                <p className="font-serif text-xl text-foreground">
                  Roasted Chicken Supreme
                </p>
                <p className="font-serif italic text-muted-foreground mt-1">
                  with Yorkshire pudding and roasted potatoes
                </p>
              </div>

              <div className="w-8 h-px bg-primary/20 mx-auto" />

              <div>
                <h3 className="font-sans uppercase tracking-[0.25em] text-xs text-primary mb-5">
                  Dessert
                </h3>
                <p className="font-serif text-xl text-foreground">
                  White Chocolate & Raspberry Crème Brûlée
                </p>
                <p className="font-serif italic text-muted-foreground mt-1">
                  with shortbread
                </p>
              </div>

              <div className="w-16 h-px bg-primary/30 mx-auto" />

              <p className="text-sm text-muted-foreground italic font-serif">
                Please inform your server of any dietary requirements or allergies.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* DRINKS TAB */}
        <TabsContent value="drinks" className="mt-0">
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm shadow-xl">
            <CardContent className="p-8 md:p-12 text-center space-y-8">
              <div>
                <h2 className="font-serif text-3xl text-foreground mb-2">Drinks</h2>
                <p className="font-serif italic text-muted-foreground text-sm">
                  Served throughout the day
                </p>
              </div>

              <div className="w-16 h-px bg-primary/30 mx-auto" />

              <div>
                <h3 className="font-sans uppercase tracking-[0.25em] text-xs text-primary mb-4">
                  Arrival & Ceremony
                </h3>
                <p className="font-serif text-lg">Prosecco</p>
                <p className="font-serif text-lg">Fresh Orange Juice</p>
                <p className="font-serif text-lg">Elderflower Cordial</p>
              </div>

              <div className="w-8 h-px bg-primary/20 mx-auto" />

              <div>
                <h3 className="font-sans uppercase tracking-[0.25em] text-xs text-primary mb-4">
                  During Dinner
                </h3>
                <p className="font-serif text-lg">Pinot Grigio — White</p>
                <p className="font-serif text-lg">Malbec — Red</p>
                <p className="font-serif text-lg">Rosé</p>
              </div>

              <div className="w-8 h-px bg-primary/20 mx-auto" />

              <div>
                <h3 className="font-sans uppercase tracking-[0.25em] text-xs text-primary mb-4">
                  Evening Reception
                </h3>
                <p className="font-serif text-lg">Full bar service available</p>
                <p className="font-serif text-base text-muted-foreground mt-1">
                  Spirits, cocktails, soft drinks & mixers
                </p>
              </div>

              <div className="w-16 h-px bg-primary/30 mx-auto" />

              <p className="text-sm italic text-muted-foreground font-serif">
                Please drink responsibly. Soft drink alternatives are available throughout.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ABOUT TAB */}
        <TabsContent value="about" className="mt-0">
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm shadow-xl">
            <CardContent className="p-8 md:p-12 space-y-10">
              {/* Theatre intro */}
              <div className="text-center">
                <p className="font-sans uppercase tracking-[0.3em] text-xs text-primary/60 mb-3">
                  A Love Story in Three Acts
                </p>
                <h2 className="font-serif text-4xl text-foreground mb-4">Oran & Kayleigh</h2>
                <p className="font-serif italic text-muted-foreground">
                  "All the world's a stage, and we could not imagine sharing ours with anyone else."
                </p>
              </div>

              <div className="w-16 h-px bg-primary/30 mx-auto" />

              {/* Act I */}
              <div>
                <p className="font-sans uppercase tracking-[0.25em] text-xs text-primary mb-2">Act I</p>
                <h3 className="font-serif text-2xl text-foreground mb-3">The Opening Scene</h3>
                <p className="font-serif text-base leading-relaxed text-muted-foreground">
                  Every great love story needs a first act — a moment when two people who had no idea
                  their lives were about to change forever find themselves sharing the same scene.
                  For Oran and Kayleigh, that moment arrived quietly, unexpectedly, and with the
                  particular warmth that only the best beginnings carry. What started as a chance
                  encounter became a conversation neither of them wanted to end.
                </p>
              </div>

              <div className="w-8 h-px bg-primary/20 mx-auto" />

              {/* Act II */}
              <div>
                <p className="font-sans uppercase tracking-[0.25em] text-xs text-primary mb-2">Act II</p>
                <h3 className="font-serif text-2xl text-foreground mb-3">The Plot Thickens</h3>
                <p className="font-serif text-base leading-relaxed text-muted-foreground">
                  The second act brought adventures, laughter, and the kind of ordinary everyday moments
                  that quietly become extraordinary in hindsight. They built a life together —
                  a shared home, shared ambitions, and an ever-growing catalogue of inside jokes
                  that nobody else fully understands. Through every scene, they discovered that
                  the other person made the story better simply by being in it.
                </p>
              </div>

              <div className="w-8 h-px bg-primary/20 mx-auto" />

              {/* Act III */}
              <div>
                <p className="font-sans uppercase tracking-[0.25em] text-xs text-primary mb-2">Act III</p>
                <h3 className="font-serif text-2xl text-foreground mb-3">Today</h3>
                <p className="font-serif text-base leading-relaxed text-muted-foreground">
                  Today is the third act — the one they have been building towards. On this stage,
                  in front of the people they love most, Oran and Kayleigh choose each other
                  completely and for always. Today is not the end of the story. It is, in every
                  sense that matters, just the beginning.
                </p>
              </div>

              <div className="w-16 h-px bg-primary/30 mx-auto" />

              {/* Venue */}
              <div className="text-center bg-primary/5 rounded-xl p-6 border border-primary/10">
                <p className="font-sans uppercase tracking-[0.25em] text-xs text-primary mb-3">Venue</p>
                <p className="font-serif text-xl text-foreground">Whirlow Brook Hall</p>
                <p className="font-serif text-muted-foreground mt-1">
                  Ecclesfield Road South, Sheffield, S11 9QD
                </p>
                <a
                  href="https://maps.google.com/?q=Whirlow+Brook+Hall+Sheffield+S11+9QD"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-3 text-xs font-sans uppercase tracking-widest text-primary border-b border-primary/30 pb-px hover:border-primary transition-colors"
                >
                  Open in Maps
                </a>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
