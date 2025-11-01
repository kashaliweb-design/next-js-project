-- Jecoluxe Impact Suite Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User Roles Enum
CREATE TYPE user_role AS ENUM ('super_admin', 'hotel_admin', 'hotel_staff');

-- Subscription Package Types
CREATE TYPE package_type AS ENUM ('basic', 'premium');

-- Hotel Status
CREATE TYPE hotel_status AS ENUM ('pending', 'active', 'suspended', 'rejected');

-- Certificate Status
CREATE TYPE certificate_status AS ENUM ('draft', 'issued', 'sent');

-- Hotels Table (create first to avoid circular dependency)
CREATE TABLE IF NOT EXISTS public.hotels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    address TEXT,
    city TEXT,
    country TEXT,
    package_type package_type NOT NULL DEFAULT 'basic',
    status hotel_status NOT NULL DEFAULT 'pending',
    logo_url TEXT,
    white_label_enabled BOOLEAN DEFAULT FALSE,
    co_branding_enabled BOOLEAN DEFAULT FALSE,
    registration_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    approved_date TIMESTAMP WITH TIME ZONE,
    approved_by UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Users Table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'hotel_staff',
    hotel_id UUID REFERENCES public.hotels(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add foreign key constraint to hotels.approved_by after users table is created
ALTER TABLE public.hotels 
ADD CONSTRAINT fk_hotels_approved_by 
FOREIGN KEY (approved_by) REFERENCES public.users(id);

-- Certificate Templates Table
CREATE TABLE IF NOT EXISTS public.certificate_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    template_url TEXT NOT NULL,
    thumbnail_url TEXT,
    package_type package_type NOT NULL,
    is_default BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Certificates Table
CREATE TABLE IF NOT EXISTS public.certificates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    certificate_number TEXT UNIQUE NOT NULL,
    hotel_id UUID NOT NULL REFERENCES public.hotels(id) ON DELETE CASCADE,
    template_id UUID REFERENCES public.certificate_templates(id),
    guest_name TEXT NOT NULL,
    guest_email TEXT,
    check_in_date DATE,
    check_out_date DATE,
    room_number TEXT,
    nights_stayed INTEGER,
    water_saved DECIMAL(10, 2) DEFAULT 0,
    energy_saved DECIMAL(10, 2) DEFAULT 0,
    carbon_offset DECIMAL(10, 2) DEFAULT 0,
    trees_equivalent DECIMAL(10, 2) DEFAULT 0,
    personalized_message TEXT,
    status certificate_status DEFAULT 'draft',
    issued_by UUID REFERENCES public.users(id),
    issued_at TIMESTAMP WITH TIME ZONE,
    sent_at TIMESTAMP WITH TIME ZONE,
    certificate_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sustainability Metrics Table (for tracking hotel-wide impact)
CREATE TABLE IF NOT EXISTS public.sustainability_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hotel_id UUID NOT NULL REFERENCES public.hotels(id) ON DELETE CASCADE,
    metric_date DATE NOT NULL,
    total_certificates INTEGER DEFAULT 0,
    total_water_saved DECIMAL(10, 2) DEFAULT 0,
    total_energy_saved DECIMAL(10, 2) DEFAULT 0,
    total_carbon_offset DECIMAL(10, 2) DEFAULT 0,
    total_trees_equivalent DECIMAL(10, 2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(hotel_id, metric_date)
);

-- Subscriptions Table
CREATE TABLE IF NOT EXISTS public.subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hotel_id UUID NOT NULL REFERENCES public.hotels(id) ON DELETE CASCADE,
    package_type package_type NOT NULL,
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT TRUE,
    amount DECIMAL(10, 2),
    currency TEXT DEFAULT 'USD',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Audit Log Table
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id),
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id UUID,
    details JSONB,
    ip_address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_users_hotel_id ON public.users(hotel_id);
CREATE INDEX idx_users_role ON public.users(role);
CREATE INDEX idx_hotels_status ON public.hotels(status);
CREATE INDEX idx_hotels_package_type ON public.hotels(package_type);
CREATE INDEX idx_certificates_hotel_id ON public.certificates(hotel_id);
CREATE INDEX idx_certificates_status ON public.certificates(status);
CREATE INDEX idx_certificates_issued_at ON public.certificates(issued_at);
CREATE INDEX idx_sustainability_metrics_hotel_id ON public.sustainability_metrics(hotel_id);
CREATE INDEX idx_sustainability_metrics_date ON public.sustainability_metrics(metric_date);
CREATE INDEX idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at);

-- Row Level Security (RLS) Policies

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hotels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificate_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sustainability_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view their own data" ON public.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Super admins can view all users" ON public.users
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND role = 'super_admin'
        )
    );

-- Hotels policies
CREATE POLICY "Hotel staff can view their own hotel" ON public.hotels
    FOR SELECT USING (
        id IN (
            SELECT hotel_id FROM public.users WHERE id = auth.uid()
        )
    );

CREATE POLICY "Super admins can view all hotels" ON public.hotels
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND role = 'super_admin'
        )
    );

-- Certificate templates policies
CREATE POLICY "Anyone authenticated can view templates" ON public.certificate_templates
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Super admins can manage templates" ON public.certificate_templates
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND role = 'super_admin'
        )
    );

-- Certificates policies
CREATE POLICY "Hotel staff can view their hotel certificates" ON public.certificates
    FOR SELECT USING (
        hotel_id IN (
            SELECT hotel_id FROM public.users WHERE id = auth.uid()
        )
    );

CREATE POLICY "Hotel staff can create certificates for their hotel" ON public.certificates
    FOR INSERT WITH CHECK (
        hotel_id IN (
            SELECT hotel_id FROM public.users WHERE id = auth.uid()
        )
    );

CREATE POLICY "Super admins can view all certificates" ON public.certificates
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND role = 'super_admin'
        )
    );

-- Sustainability metrics policies
CREATE POLICY "Hotel staff can view their metrics" ON public.sustainability_metrics
    FOR SELECT USING (
        hotel_id IN (
            SELECT hotel_id FROM public.users WHERE id = auth.uid()
        )
    );

CREATE POLICY "Super admins can view all metrics" ON public.sustainability_metrics
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND role = 'super_admin'
        )
    );

-- Functions for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_hotels_updated_at BEFORE UPDATE ON public.hotels
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_certificate_templates_updated_at BEFORE UPDATE ON public.certificate_templates
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_certificates_updated_at BEFORE UPDATE ON public.certificates
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sustainability_metrics_updated_at BEFORE UPDATE ON public.sustainability_metrics
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON public.subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to generate certificate number
CREATE OR REPLACE FUNCTION generate_certificate_number()
RETURNS TEXT AS $$
DECLARE
    new_number TEXT;
    counter INTEGER;
BEGIN
    SELECT COUNT(*) + 1 INTO counter FROM public.certificates;
    new_number := 'JEC-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(counter::TEXT, 6, '0');
    RETURN new_number;
END;
$$ LANGUAGE plpgsql;

-- Insert default super admin (update email/password as needed)
-- Note: You'll need to create this user in Supabase Auth first, then update this
-- INSERT INTO public.users (id, email, full_name, role)
-- VALUES ('YOUR-AUTH-USER-ID', 'admin@jecoluxe.com', 'Super Admin', 'super_admin');

-- Insert default certificate templates
INSERT INTO public.certificate_templates (name, description, template_url, package_type, is_default, is_active)
VALUES 
    ('Jecoluxe Classic', 'Default certificate template with Jecoluxe branding', '/templates/classic.png', 'basic', true, true),
    ('Eco Warrior', 'Premium eco-themed certificate', '/templates/eco-warrior.png', 'premium', false, true),
    ('Luxury Green', 'Elegant premium certificate design', '/templates/luxury-green.png', 'premium', false, true),
    ('Ocean Blue', 'Ocean-inspired sustainability certificate', '/templates/ocean-blue.png', 'premium', false, true),
    ('Forest Guardian', 'Nature-themed premium certificate', '/templates/forest-guardian.png', 'premium', false, true);
