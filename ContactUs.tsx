import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Phone, Mail, MapPin, Clock, MessageCircle, CheckCircle, Headphones } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
export default function ContactUs() {
  const sendMessage = trpc.contact.send.useMutation();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) { toast.error("Please enter your name"); return; }
    if (!formData.email.trim()) { toast.error("Please enter your email"); return; }
    if (!formData.subject.trim()) { toast.error("Please enter a subject"); return; }
    if (!formData.message.trim()) { toast.error("Please enter a message"); return; }

    try {
      await sendMessage.mutateAsync({
        name: formData.name,
        email: formData.email,
        phone: formData.phone || undefined,
        subject: formData.subject,
        message: formData.message,
      });
      toast.success("Message sent! We'll get back to you shortly.");
      setSubmitted(true);
      setFormData({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (error) {
      toast.error("Failed to send message. Please try again or contact us via WhatsApp.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <SEO
        title="Contact Us | Guided NZ Tours & Transfers Queenstown"
        description="Get in touch with Guided NZ Tours & Transfers. Call, WhatsApp, or email us to book a private tour, transfer, or ski shuttle in Queenstown, New Zealand."
        path="/contact"
        keywords="contact Guided NZ, Queenstown tour booking, book private tour NZ, Queenstown transfer enquiry, WhatsApp tour booking NZ"
      />
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-b from-slate-900 to-slate-800 text-white pt-32 pb-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Contact Us</h1>
          <p className="text-lg text-gray-200 max-w-2xl mx-auto">
            Have a question about our private tours or transfers? Get in touch — we typically respond within a few hours.
          </p>
        </div>
      </section>

      {/* Trust Bar */}
      <section className="bg-white border-b border-gray-100 py-5 px-4">
        <div className="max-w-6xl mx-auto flex flex-wrap justify-center gap-6 md:gap-10 text-sm text-gray-700">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-blue-600" />
            <span>Local Queenstown Business</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" />
            <span>5 min from Queenstown Airport</span>
          </div>
          <div className="flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-blue-600" />
            <span>Fast Response via WhatsApp</span>
          </div>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Get in Touch</h2>
            <p className="text-gray-600 mb-8">
              Whether you need help choosing a tour, want to book a private transfer, or have a custom request — we're here to help.
            </p>

            <div className="space-y-4">
              {/* Address */}
              <Card className="p-5">
                <div className="flex gap-4 items-start">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-orange-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm mb-1">Address</h3>
                    <p className="text-gray-700">3/259 Hawthorn Drive, Frankton, Queenstown</p>
                    <p className="text-xs text-gray-500 mt-1">5 minutes from Queenstown Airport</p>
                  </div>
                </div>
              </Card>

              {/* Phone */}
              <Card className="p-5">
                <div className="flex gap-4 items-start">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <Phone className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm mb-1">Phone</h3>
                    <a href="tel:+64277050258" className="text-blue-700 hover:underline font-medium">
                      +64 27 705 0258
                    </a>
                  </div>
                </div>
              </Card>

              {/* WhatsApp */}
              <Card className="p-5 bg-green-50 border-green-200">
                <div className="flex gap-4 items-start">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                    <MessageCircle className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm mb-1">WhatsApp</h3>
                    <a
                      href="https://wa.me/64277050258"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-green-700 hover:underline font-medium"
                    >
                      +64 27 705 0258
                    </a>
                    <p className="text-xs text-gray-500 mt-1">Usually available within minutes</p>
                  </div>
                </div>
              </Card>

              {/* Support */}
              <Card className="p-5">
                <div className="flex gap-4 items-start">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                    <Headphones className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm mb-1">Support Line</h3>
                    <a href="tel:+64272386025" className="text-purple-700 hover:underline font-medium">
                      +64 27 238 6025
                    </a>
                    <p className="text-xs text-gray-500 mt-1">For on-trip assistance</p>
                  </div>
                </div>
              </Card>

              {/* Email */}
              <Card className="p-5">
                <div className="flex gap-4 items-start">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                    <Mail className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm mb-1">Email</h3>
                    <a href="mailto:Hello@guidednz.com" className="text-red-600 hover:underline font-medium">
                      Hello@guidednz.com
                    </a>
                    <p className="text-xs text-gray-500 mt-1">We respond within a few hours</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Contact Form */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Send Us a Message</h2>
            {submitted ? (
              <Card className="p-8 text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Message Sent</h3>
                <p className="text-gray-600 mb-6">
                  Thank you for getting in touch. We'll respond to your enquiry at Hello@guidednz.com within a few hours.
                </p>
                <Button
                  variant="outline"
                  onClick={() => setSubmitted(false)}
                  className="border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white"
                >
                  Send Another Message
                </Button>
              </Card>
            ) : (
              <Card className="p-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Your name"
                    />
                  </div>

                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="your@email.com"
                    />
                  </div>

                  <div>
                    <Label htmlFor="phone">Phone (optional)</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+64 27 705 0258"
                    />
                  </div>

                  <div>
                    <Label htmlFor="subject">Subject *</Label>
                    <Input
                      id="subject"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder="e.g. Private tour enquiry, Transfer booking"
                    />
                  </div>

                  <div>
                    <Label htmlFor="message">Message *</Label>
                    <Textarea
                      id="message"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Tell us about your travel plans, group size, preferred dates, or any questions..."
                      rows={5}
                    />
                  </div>

                  <div className="bg-blue-50 rounded-lg p-3 text-sm text-blue-800">
                    Your message will be sent to our team at Hello@guidednz.com. We'll respond within a few hours.
                  </div>

                  <Button
                    type="submit"
                    disabled={sendMessage.isPending}
                    className="w-full bg-[#2563EB] hover:bg-blue-700 text-white"
                  >
                    {sendMessage.isPending ? "Sending..." : "Send Message"}
                  </Button>
                </form>
              </Card>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
