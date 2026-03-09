import { Helmet } from 'react-helmet-async';

interface SEOProps {
    title?: string;
    description?: string;
    keywords?: string;
    author?: string;
}

const SEO = ({
    title = 'NC Techvastra - Premium Electronics & Wellness',
    description = 'Shop the best earphones, massagers and wellness tech at NC Techvastra. Quality products, lightning fast delivery.',
    keywords = 'electronics, earphones, massagers, tech, wellness',
    author = 'NC Techvastra'
}: SEOProps) => {
    return (
        <Helmet>
            <title>{title}</title>
            <meta name='description' content={description} />
            <meta name='keywords' content={keywords} />
            <meta name='author' content={author} />

            {/* Open Graph / Facebook */}
            <meta property="og:type" content="website" />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />

            {/* Twitter */}
            <meta property="twitter:card" content="summary_large_image" />
            <meta property="twitter:title" content={title} />
            <meta property="twitter:description" content={description} />
        </Helmet>
    );
};

export default SEO;
