'use client';

import { ArrowRightIcon, SparklesIcon } from '@heroicons/react/24/outline';

export default function Hero() {
    return (
        <div className="hero min-h-screen bg-base-200 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute inset-0 z-0 opacity-20">
                <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primary rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
                <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-secondary rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
                <div className="absolute bottom-[-20%] left-[20%] w-96 h-96 bg-accent rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>
            </div>

            <div className="hero-content text-center z-10">
                <div className="max-w-md">
                    <div>
                        <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                            Hello there
                        </h1>
                    </div>

                    <p className="py-6 text-lg">
                        Provident cupiditate voluptatem et in. Quaerat fugiat ut assumenda excepturi exercitationem
                        quasi. In deleniti eaque aut repudiandae et a id nisi.
                    </p>

                    <div className="flex gap-4 justify-center">
                        <button className="btn btn-primary">
                            Get Started
                            <ArrowRightIcon className="w-5 h-5 ml-2" />
                        </button>
                        <button className="btn btn-outline btn-secondary">
                            <SparklesIcon className="w-5 h-5 mr-2" />
                            Learn More
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
