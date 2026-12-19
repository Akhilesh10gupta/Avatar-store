import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Akhilesh Gupta — Full-Stack Developer | Avatar Play',
    description:
        'Meet Akhilesh Gupta, Full-Stack Developer behind Avatar Play. Explore skills in Next.js, React, TypeScript, Firebase, Node.js, experience logs, and live web projects.',
    alternates: {
        canonical: 'https://avatarplay.in/developer',
    },
};

export default function DeveloperLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
