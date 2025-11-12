import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import HeroSection from "@/components/ui/hero";
import { featuresData, howItWorksData, statsData, testimonialsData } from "@/data/landing";
import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <div className="mt-40">
      <HeroSection></HeroSection>

      {/*STATS DATA*/}
      <section className="py-13 bg-emerald-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {statsData.map((item, index) => {
            return (
              <div key={index} className="text-center">
                <div className="text-4xl font-bold text-emerald-600 mb-2">{item.value}</div>
                <div className="text-gray-600">{item.label}</div>
              </div>
            );
          })}
          </div>
        </div>
      </section>

      {/*FEATURES DATA*/}
      <section className="py-15">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Everything you need to manage your finances</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuresData.map((feature, index)=>(
              <Card key={index} className={"p-6"}>
                <CardContent className={"space-y-4 pt-4"}>
                  {feature.icon}
                  <h3 className="text-xl font-semibold">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/*HOW IT WORKS*/}
      <section className="py-15 bg-emerald-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {howItWorksData.map((step, index)=>(
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  {step.icon}
                </div>
                <h3 className="text-xl font-semibold mb-4">
                  {step.title}
                </h3>
                <p className="text-gray-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/*TESTIMONIALS DATA*/}
      <section className="py-15">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">What Our Users Say</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonialsData.map((testimonial, index)=>(
              <Card key={index} className={"p-6"}>
                <CardContent className={"pt-4"}>
                  <div className="flex items-center mb-4">
                    <Image 
                      src={testimonial.image}
                      alt={testimonial.name}
                      width={40}
                      height={40}
                      className="rounded-full"
                    />
                    <div className="ml-4">
                      <div className="font-semibold">
                        {testimonial.name}
                      </div>
                      <div className="text-sm text-gray-600">
                        {testimonial.role}
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-600">{testimonial.quote}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/*CALL TO ACTION*/}
      <section className="py-15 bg-emerald-500">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-center mb-6 text-white">
            Ready to Take Control of Your Finances?
          </h2>
          <p className="text-emerald-100 mb-8 max-w-3xl mx-auto ">
            Join thousands of users who are already managing their finances smarter with WeBudget
          </p>
          <Link href={"/dashboard"}>
            <Button 
              size={"lg"}
              className={"bg-white text-emerald-600 hover:bg-emerald-50 animate-bounce"}
            >
            Start Free Trial
            </Button>
          </Link>
        </div>
      </section>

    </div>
  );
}
