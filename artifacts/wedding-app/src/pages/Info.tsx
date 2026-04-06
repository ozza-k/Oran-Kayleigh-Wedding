import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

export default function Info() {
  const timings = [
    { time: "3:00 PM", event: "Guests Arrive & Welcome Drinks" },
    { time: "4:00 PM", event: "Wedding Ceremony" },
    { time: "4:45 PM", event: "Drinks Reception & Canapés" },
    { time: "6:30 PM", event: "Wedding Breakfast (Dinner)" },
    { time: "8:30 PM", event: "Evening Guests Arrive" },
    { time: "9:00 PM", event: "First Dance" },
    { time: "9:15 PM", event: "Evening Party Begins" },
    { time: "12:00 AM", event: "Carriages (End of Evening)" },
  ];

  return (
    <div className="max-w-3xl mx-auto py-8">
      <h1 className="text-4xl font-serif text-center mb-12 text-foreground">Information Hub</h1>
      
      <Tabs defaultValue="timings" className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-primary/5 h-14 rounded-xl p-1 mb-8 overflow-x-auto flex-nowrap">
          <TabsTrigger value="timings" className="font-serif text-lg rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Timings</TabsTrigger>
          <TabsTrigger value="menu" className="font-serif text-lg rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Menu</TabsTrigger>
          <TabsTrigger value="drinks" className="font-serif text-lg rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Drinks</TabsTrigger>
          <TabsTrigger value="about" className="font-serif text-lg rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">About</TabsTrigger>
        </TabsList>

        <TabsContent value="timings" className="mt-0">
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm shadow-xl">
            <CardContent className="p-8 md:p-12 relative">
              <div className="absolute left-1/2 top-12 bottom-12 w-px bg-primary/20 -translate-x-1/2 hidden md:block" />
              <div className="space-y-8 relative">
                {timings.map((item, index) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    key={index} 
                    className={`flex flex-col md:flex-row items-center gap-4 ${index % 2 === 0 ? 'md:flex-row-reverse' : ''}`}
                  >
                    <div className={`w-full md:w-1/2 text-center ${index % 2 === 0 ? 'md:text-left md:pl-8' : 'md:text-right md:pr-8'}`}>
                      <div className="font-sans text-primary tracking-widest text-sm font-semibold">{item.time}</div>
                      <div className="font-serif text-xl mt-1">{item.event}</div>
                    </div>
                    <div className="w-4 h-4 rounded-full bg-primary/20 border-2 border-primary z-10 shrink-0 hidden md:block" />
                    <div className="w-full md:w-1/2 hidden md:block" />
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="menu" className="mt-0">
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm shadow-xl text-center">
            <CardContent className="p-8 md:p-12 space-y-12">
              <div className="text-primary opacity-50 mb-4">❧</div>
              
              <div>
                <h3 className="font-sans uppercase tracking-[0.2em] text-primary mb-6 text-sm">Starters</h3>
                <div className="space-y-4 font-serif text-lg">
                  <p>Smoked Salmon with Lemon Crème Fraîche</p>
                  <div className="text-primary/50 text-sm">~ or ~</div>
                  <p>Roasted Red Pepper Soup (V)</p>
                </div>
              </div>

              <div>
                <h3 className="font-sans uppercase tracking-[0.2em] text-primary mb-6 text-sm">Mains</h3>
                <div className="space-y-4 font-serif text-lg">
                  <p>Herb-Crusted Lamb with Dauphinoise Potatoes</p>
                  <div className="text-primary/50 text-sm">~ or ~</div>
                  <p>Pan-Seared Sea Bass with Saffron Butter (GF)</p>
                  <div className="text-primary/50 text-sm">~ or ~</div>
                  <p>Wild Mushroom Wellington (V)</p>
                </div>
              </div>

              <div>
                <h3 className="font-sans uppercase tracking-[0.2em] text-primary mb-6 text-sm">Desserts</h3>
                <div className="space-y-4 font-serif text-lg">
                  <p>Vanilla Panna Cotta with Berry Compote</p>
                  <div className="text-primary/50 text-sm">~ or ~</div>
                  <p>Warm Chocolate Fondant</p>
                  <div className="text-primary/50 text-sm">~ or ~</div>
                  <p>Cheese & Biscuit Selection</p>
                </div>
              </div>

              <div className="text-primary opacity-50 mt-4">☙</div>
              <p className="text-sm text-muted-foreground italic font-serif">Please inform your server of any dietary requirements.</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="drinks" className="mt-0">
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm shadow-xl text-center">
            <CardContent className="p-8 md:p-12 space-y-10">
              <div>
                <h3 className="font-sans uppercase tracking-[0.2em] text-primary mb-4 text-sm">Welcome Drinks</h3>
                <p className="font-serif text-lg">Prosecco, Orange Juice, Elderflower Cordial</p>
              </div>
              <div>
                <h3 className="font-sans uppercase tracking-[0.2em] text-primary mb-4 text-sm">Table Wine</h3>
                <p className="font-serif text-lg">Pinot Grigio (White)<br/>Malbec (Red)<br/>Rosé</p>
              </div>
              <div>
                <h3 className="font-sans uppercase tracking-[0.2em] text-primary mb-4 text-sm">Evening</h3>
                <p className="font-serif text-lg">Full bar service available</p>
              </div>
              <div>
                <h3 className="font-sans uppercase tracking-[0.2em] text-primary mb-4 text-sm">Soft Drinks</h3>
                <p className="font-serif text-lg">A selection of soft drinks and mixers</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="about" className="mt-0">
          <Card className="border-primary/20 bg-card/80 backdrop-blur-sm shadow-xl">
            <CardContent className="p-8 md:p-12 space-y-8">
              <div className="text-center">
                <h3 className="font-serif text-3xl mb-4 text-primary">How We Met</h3>
                <p className="font-serif text-lg leading-relaxed text-muted-foreground">
                  It started with a shared coffee in a small café on a rainy Tuesday. What was supposed to be a quick hello turned into three hours of endless conversation. Six years, countless adventures, and one beautiful proposal later, we are finally tying the knot.
                </p>
              </div>
              <hr className="border-primary/20 my-8" />
              <div className="text-center">
                <h3 className="font-serif text-3xl mb-6 text-primary">Our Journey</h3>
                <div className="space-y-4 font-serif text-lg text-muted-foreground">
                  <p><strong className="text-foreground">2019</strong> — The first coffee</p>
                  <p><strong className="text-foreground">2020</strong> — Our first holiday together</p>
                  <p><strong className="text-foreground">2022</strong> — Moving into our first home</p>
                  <p><strong className="text-foreground">2024</strong> — The proposal in Paris</p>
                  <p><strong className="text-foreground">2025</strong> — Saying "I do"</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
