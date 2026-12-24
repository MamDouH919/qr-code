'use client';

import React, { useEffect, useState } from 'react';
import { Box, Button, Container, Typography, styled } from '@mui/material';
import { ArrowBack, ArrowForward } from '@mui/icons-material';
import Image from 'next/image';
import Link from 'next/link';

import { ourClients, type Client } from '@/lib/clients';
import type { Lang } from '@/lib/plans';

// Styled Components
const ScrollContainer = styled(Box)(({ theme }) => ({
    position: 'relative',
    overflow: 'hidden',
    padding: theme.spacing(4, 0),
    '&::before, &::after': {
        content: '""',
        position: 'absolute',
        top: 0,
        bottom: 0,
        width: '100px',
        zIndex: 2,
        pointerEvents: 'none',
        [theme.breakpoints.down('sm')]: {
            width: '40px',
        },
    },
    '&::before': {
        left: 0,
        background: 'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(255,255,255,0) 100%)',
    },
    '&::after': {
        right: 0,
        background: 'linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(255,255,255,0) 100%)',
    },
}));

const ScrollTrack = styled(Box)(({ theme }) => ({
    display: 'flex',
    gap: '24px',
    width: 'fit-content',
    animation: 'scroll 40s linear infinite',
    '&:hover': {
        animationPlayState: 'paused',
    },
    [theme.breakpoints.down('sm')]: {
        gap: '16px',
        animation: 'scroll 30s linear infinite',
    },
    '@keyframes scroll': {
        '0%': {
            transform: 'translateX(0)',
        },
        '100%': {
            transform: 'translateX(-50%)',
        },
    },
}));

const ImageCard = styled(Box)(({ theme }) => ({
    position: 'relative',
    width: '300px',
    height: '200px',
    flexShrink: 0,
    borderRadius: theme.spacing(2),
    overflow: 'hidden',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    '&:hover': {
        transform: 'translateY(-8px)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
    },
    [theme.breakpoints.down('md')]: {
        width: '250px',
        height: '170px',
    },
    [theme.breakpoints.down('sm')]: {
        width: '200px',
        height: '140px',
    },
}));

export { ourClients };

const translations = {
    ar: {
        title: 'أنشطة بتستخدم صفحاتنا',
        subtitle: 'دوس على أي نشاط وشوف صفحته زي ما عملاؤه بيشوفوها',
        all: 'كل العملاء',
    },
    en: {
        title: 'Businesses using our pages',
        subtitle: 'Open any of them to see the page their customers see',
        all: 'View all customers',
    },
};

const CustomerImagesSection = ({ language = 'en' }: { language?: Lang }) => {
    const t = translations[language];
    // The backend is the source of truth; the static list shows until it answers and covers it being down or empty.
    const [clients, setClients] = useState<Client[]>(ourClients);

    useEffect(() => {
        fetch('/api/clients')
            .then((res) => (res.ok ? res.json() : []))
            .then((data: Client[]) => {
                if (Array.isArray(data) && data.length) setClients(data);
            })
            .catch(() => { /* keep the static list */ });
    }, []);

    // Duplicate the array multiple times to create seamless infinite scroll
    const duplicatedImages = [...clients, ...clients, ...clients, ...clients];

    return (
        <Box sx={{ py: { xs: 6, md: 10 } }} id="clients">
            <Container maxWidth="lg">
                <Box sx={{ textAlign: 'center', mb: { xs: 4, md: 6 } }}>
                    <Typography
                        variant="h3"
                        gutterBottom
                        fontWeight="bold"
                        sx={{
                            fontSize: { xs: '1.75rem', sm: '2.5rem', md: '3rem' }
                        }}
                    >
                        {t.title}
                    </Typography>
                    <Typography
                        variant="h6"
                        color="text.secondary"
                        sx={{
                            fontSize: { xs: '1rem', sm: '1.15rem', md: '1.25rem' }
                        }}
                    >
                        {t.subtitle}
                    </Typography>

                    <Button
                        component={Link}
                        href="/customers"
                        variant="outlined"
                        color="inherit"
                        endIcon={language === 'ar' ? <ArrowBack /> : <ArrowForward />}
                        sx={{ mt: 3 }}
                    >
                        {t.all}
                    </Button>
                </Box>
            </Container>

            {/* The strip scrolls by physical left/right, whatever the page direction. */}
            <ScrollContainer dir="ltr">
                <ScrollTrack>
                    {duplicatedImages.map((image, index) => (
                        <ImageCard key={`${image.id}-${index}`}>
                            <Link href={`/${image.id}`}>
                                <Image
                                    src={image.src}
                                    alt={image.name}
                                    fill
                                    style={{ objectFit: 'cover' }}
                                    sizes="(max-width: 600px) 200px, (max-width: 960px) 250px, 300px"
                                />
                            </Link>
                        </ImageCard>
                    ))}
                </ScrollTrack>
            </ScrollContainer>
        </Box>
    );
};

export default CustomerImagesSection;