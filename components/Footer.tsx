import { Box, Typography, Container, useTheme, Paper, Stack } from '@mui/material';
import Image from 'next/image';
import Link from 'next/link';

const translations = {
    ar: {
        copyright: 'حقوق النشر © {year} Mountain. كل الحقوق محفوظة.',
        forQrPrice: 'للاستعلام علي الأسعار والتفاصيل',
        homepage: 'الصفحة الرئيسية'
    },
    en: {
        copyright: '© {year} Mountain. All rights reserved.',
        forQrPrice: 'For QR Prices and Details',
        homepage: 'Home page'
    },
};

const Footer = ({ slug }: { slug: string }) => {
    const currentYear = new Date().getFullYear();
    const theme = useTheme();

    const t = theme.direction === 'rtl' ? translations.ar : translations.en;

    return (
        <Paper sx={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}>
            <Box
                component="footer"
                sx={{
                    py: 3,
                    px: 2,
                    mt: 'auto',
                }}
            >
                <Container maxWidth="lg">
                    <Stack
                        justifyContent={"center"}
                        alignItems={"center"}
                        spacing={2}
                    >
                        {/* Logo */}
                        <Box
                            sx={slug === "osa" ? undefined : {
                                position: 'relative',
                                width: 40,
                                height: 40,
                            }}
                        >
                            {slug === "osa" ?
                                <Typography
                                    component={Link}
                                    href={"https://mamdouh.mountain-egy.site/"}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    variant="body1"
                                    color="text.primary"
                                    sx={{ whiteSpace: 'nowrap', textDecoration: 'none', fontWeight: 600, '&:hover': { color: 'primary.main' } }}
                                >
                                    Mamdouh Mohammed
                                </Typography>
                                : <Link href={"https://mountain-egy.site"} target="_blank" rel="noopener noreferrer">
                                    <Image
                                        src="/mountain/logo.webp"
                                        alt="Company Logo"
                                        fill
                                        style={{ objectFit: 'contain' }}
                                    />
                                </Link>}
                        </Box>

                        {/* Copyright */}
                        <Typography variant="body2" color="text.secondary" align="center">
                            {t.forQrPrice}: <Typography
                                color='primary'
                                component={Link} href={"https://qr.mountain-egy.site"} target="_blank" rel="noopener noreferrer">
                                {t.homepage}
                            </Typography>
                        </Typography>
                        <Typography variant="body2" color="text.secondary" align="center">
                            {t.copyright.replace('{year}', String(currentYear))}
                        </Typography>
                    </Stack>
                </Container>
            </Box>
        </Paper>
    );
};

export default Footer;
