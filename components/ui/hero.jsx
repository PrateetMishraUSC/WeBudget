"use client";

import Link from "next/link"
import { Button } from "./button"
import Image from "next/image"
import { useEffect, useRef } from "react"

const HeroSection = () => {

    const imageRef = useRef() 

    useEffect(() => {
        const imageElement = imageRef.current;

        const handleScroll = () => {
            const scrollPosition = window.scrollY;
            const scrollThreshold = 100; 

            if(scrollPosition > scrollThreshold) {
                imageElement.classList.add("scrolled")
            } else {
                imageElement.classList.remove("scrolled")
            }
        };

        window.addEventListener("scroll",handleScroll);

        return ()=> window.removeEventListener("scroll", handleScroll)
    }, [])

  return (
    <div className="pb-20 px-4">
        <div className="container mx-auto text-center">
            <h1 className="text-5xl md:text-8xl lg:text-[105px] pb-6 gradient gradient-title">
                Smarter Budgeting<br/> With Fairer Splits
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                An AI-driven platform that unifies smart budgeting and seamless bill splitting
                delivering real-time insights, optimized spending with fair and transparent expense sharing.
            </p>
            <div className="flex justify-center space-x-4">
                <Link href={"/dashboard"}>
                    <Button className={"px-8"} size={"lg"}>
                        Get Started For Free
                    </Button>
                </Link>
                <Link href={"/demo"}>
                    <Button className={"px-8"} size={"lg"} variant={"outline"}>
                        Watch A Demo 
                    </Button>
                </Link>
            </div>
        </div>
        <div className="hero-image-wrapper">
            <div ref={imageRef} className="hero-image">
                <Image  
                src={"/HeroSectionImage2_cropped_new.png"}
                width={1380}
                height={720}
                alt="dashboard preview"
                className="rounded-lg shadow-2xl border mx-auto"
                priority
                />
            </div>
        </div>
    </div>
  )
}

export default HeroSection