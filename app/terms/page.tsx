"use client"

import Link from "next/link"
import { ArrowLeft, FileText, Scale, AlertTriangle, CheckCircle } from "lucide-react"
import Header from "@/components/header"
import Footer from "@/components/footer"

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="max-w-4xl mx-auto px-6 py-16">
        <Link href="/" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 mb-8 transition-colors">
          <ArrowLeft size={20} />
          Back to home
        </Link>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 rounded-lg flex items-center justify-center shadow-lg">
              <FileText size={24} className="text-white" />
            </div>
            <h1 className="text-4xl font-bold text-foreground">Terms of Service</h1>
          </div>
          <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
        </div>

        <div className="prose prose-lg dark:prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
              <Scale size={20} className="text-primary" />
              1. Acceptance of Terms
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              By accessing and using SOSInformatic ("the Website"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">2. Use License</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Permission is granted to temporarily access the materials on SOSInformatic's website for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
              <li>Modify or copy the materials</li>
              <li>Use the materials for any commercial purpose or for any public display</li>
              <li>Attempt to decompile or reverse engineer any software contained on the website</li>
              <li>Remove any copyright or other proprietary notations from the materials</li>
              <li>Transfer the materials to another person or "mirror" the materials on any other server</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
              <AlertTriangle size={20} className="text-primary" />
              3. User Content and Conduct
            </h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">3.1 Content Submission</h3>
                <p className="text-muted-foreground leading-relaxed">
                  When you submit content to SOSInformatic, you grant us a worldwide, non-exclusive, royalty-free license to use, reproduce, modify, and distribute your content for the purpose of operating and promoting the website.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">3.2 Prohibited Activities</h3>
                <p className="text-muted-foreground leading-relaxed mb-2">You agree not to:</p>
                <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                  <li>Post content that is illegal, harmful, threatening, abusive, or defamatory</li>
                  <li>Impersonate any person or entity or falsely state your affiliation</li>
                  <li>Upload viruses, malware, or any other malicious code</li>
                  <li>Violate any applicable laws or regulations</li>
                  <li>Interfere with or disrupt the website or servers</li>
                  <li>Collect or store personal data about other users without permission</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">4. Intellectual Property</h2>
            <p className="text-muted-foreground leading-relaxed">
              The content on SOSInformatic, including but not limited to text, graphics, logos, images, and software, is the property of SOSInformatic or its content suppliers and is protected by international copyright and trademark laws. You may not use our content without express written permission.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">5. Third-Party Content and Links</h2>
            <p className="text-muted-foreground leading-relaxed">
              Our website may contain links to third-party websites and may display content from external sources. We are not responsible for the content, privacy policies, or practices of third-party websites. Your use of third-party websites is at your own risk.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">6. Disclaimer</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The materials on SOSInformatic's website are provided on an 'as is' basis. SOSInformatic makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties including, without limitation:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
              <li>Implied warranties or conditions of merchantability</li>
              <li>Fitness for a particular purpose</li>
              <li>Non-infringement of intellectual property or other violation of rights</li>
              <li>Accuracy, reliability, or currency of any information on the website</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">7. Limitations of Liability</h2>
            <p className="text-muted-foreground leading-relaxed">
              In no event shall SOSInformatic or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on SOSInformatic's website, even if SOSInformatic or an authorized representative has been notified orally or in writing of the possibility of such damage.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">8. Accuracy of Materials</h2>
            <p className="text-muted-foreground leading-relaxed">
              The materials appearing on SOSInformatic's website could include technical, typographical, or photographic errors. SOSInformatic does not warrant that any of the materials on its website are accurate, complete, or current. SOSInformatic may make changes to the materials contained on its website at any time without notice.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">9. Modifications to Terms</h2>
            <p className="text-muted-foreground leading-relaxed">
              SOSInformatic may revise these terms of service at any time without notice. By using this website, you are agreeing to be bound by the then current version of these terms of service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">10. Termination</h2>
            <p className="text-muted-foreground leading-relaxed">
              We may terminate or suspend your access to our website immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms. Upon termination, your right to use the website will cease immediately.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4">11. Governing Law</h2>
            <p className="text-muted-foreground leading-relaxed">
              These terms and conditions are governed by and construed in accordance with applicable laws. Any disputes relating to these terms and conditions will be subject to the exclusive jurisdiction of the courts in the applicable jurisdiction.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
              <CheckCircle size={20} className="text-primary" />
              12. Contact Information
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              If you have any questions about these Terms of Service, please contact us:
            </p>
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <p className="text-foreground font-medium">SOSInformatic</p>
              <p className="text-muted-foreground">Email: <a href="mailto:contact@sosinformatic.com" className="text-primary hover:underline">contact@sosinformatic.com</a></p>
            </div>
          </section>
        </div>
      </div>

      <Footer />
    </div>
  )
}

