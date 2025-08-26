'use client'

import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, Zap, Users, Download } from 'lucide-react'
import Link from 'next/link'
import Hero from '@/components/Hero'
import Footer from '@/components/Footer'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border/40">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="font-bold text-xl">
            StoryToon
          </Link>
          
          <div className="hidden md:flex items-center space-x-6">
            <Link href="#how-it-works" className="text-muted-foreground hover:text-foreground transition-colors">
              How It Works
            </Link>
            <Link href="#examples" className="text-muted-foreground hover:text-foreground transition-colors">
              Examples
            </Link>
            <Link href="#pricing" className="text-muted-foreground hover:text-foreground transition-colors">
              Pricing
            </Link>
          </div>
          
          <Button asChild>
            <Link href="/workspace">
              Try Now
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <Hero />

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 bg-muted/20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">How It Works</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Transform your story into a comic in just a few simple steps
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                step: "1",
                icon: BookOpen,
                title: "Write Your Story",
                description: "Paste your story or upload a text file. Our AI will automatically parse scenes, characters, and dialogue."
              },
              {
                step: "2", 
                icon: Zap,
                title: "Generate Panels",
                description: "AI creates consistent characters and generates comic panels with proper layouts and speech balloons."
              },
              {
                step: "3",
                icon: Download,
                title: "Export & Share",
                description: "Download your comic as high-quality PNG panels or a complete PDF ready for printing."
              }
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                viewport={{ once: true }}
              >
                <Card className="relative h-full glass-effect border-white/10 hover:border-white/20 transition-all duration-300">
                  <CardHeader className="text-center">
                    <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <item.icon className="h-8 w-8 text-primary" />
                    </div>
                    <div className="absolute -top-4 -right-4 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-sm font-bold">
                      {item.step}
                    </div>
                    <CardTitle className="text-xl">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-center">
                      {item.description}
                    </CardDescription>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Examples Section */}
      <section id="examples" className="py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">See It In Action</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Check out these examples of stories transformed into comics
            </p>
            <Button asChild size="lg">
              <Link href="/workspace?demo=true">
                <BookOpen className="mr-2 h-5 w-5" />
                Try Demo Story
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <Card className="glass-effect border-white/10">
              <CardHeader>
                <CardTitle className="text-2xl">Demo Story: "The Broken Clock"</CardTitle>
                <CardDescription>
                  A short story about fixing an old clock, automatically converted into comic panels
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-muted/50 rounded-lg p-6 font-mono text-sm">
                  <p className="mb-2">Mina stared at the silent clock above the shop door. "It stopped again," she sighed.</p>
                  <p className="mb-2">Old Kumar wiped his hands. "Maybe it wants a day off."</p>
                  <p className="mb-2">A bus grumbled outside; evening light spilled onto copper gears.</p>
                  <p className="mb-2">Mina lifted a tiny spring. "One last try," she said, hopeful.</p>
                  <p>The clock clicked—then chimed. Mina grinned. "Back to work."</p>
                </div>
                <p className="text-sm text-muted-foreground mt-4">
                  → Automatically generates ~4 panels with Mina and Kumar characters, dialogue balloons, and scene transitions
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-muted/20">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to Create?</h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Start turning your stories into comics today. No signup required.
            </p>
            <Button asChild size="lg" className="text-lg px-8 py-6 rounded-full">
              <Link href="/workspace">
                <BookOpen className="mr-2 h-5 w-5" />
                Open Workspace
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
