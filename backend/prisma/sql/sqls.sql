--
-- PostgreSQL database dump
--

\restrict HSnk2jjs6YMdpDsnDQU3lYL4GG5dWrvLldzLaKtlvoNgXwRc4M12LMMAMg5Be2T

-- Dumped from database version 18.1
-- Dumped by pg_dump version 18.1

-- Started on 2026-02-03 23:31:10

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 219 (class 1259 OID 16391)
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public._prisma_migrations OWNER TO postgres;

--
-- TOC entry 223 (class 1259 OID 16418)
-- Name: amphoes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.amphoes (
    id integer NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    province_id integer NOT NULL
);


ALTER TABLE public.amphoes OWNER TO postgres;

--
-- TOC entry 222 (class 1259 OID 16417)
-- Name: amphoes_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.amphoes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.amphoes_id_seq OWNER TO postgres;

--
-- TOC entry 5513 (class 0 OID 0)
-- Dependencies: 222
-- Name: amphoes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.amphoes_id_seq OWNED BY public.amphoes.id;


--
-- TOC entry 265 (class 1259 OID 16723)
-- Name: assistance_request_equipment_categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.assistance_request_equipment_categories (
    id integer NOT NULL,
    quantity integer NOT NULL,
    assistance_request_id integer CONSTRAINT assistance_request_equipment_cat_assistance_request_id_not_null NOT NULL,
    equipment_category_id integer CONSTRAINT assistance_request_equipment_cat_equipment_category_id_not_null NOT NULL,
    price double precision DEFAULT 0.0 NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.assistance_request_equipment_categories OWNER TO postgres;

--
-- TOC entry 264 (class 1259 OID 16722)
-- Name: assistance_request_equipment_categories_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.assistance_request_equipment_categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.assistance_request_equipment_categories_id_seq OWNER TO postgres;

--
-- TOC entry 5514 (class 0 OID 0)
-- Dependencies: 264
-- Name: assistance_request_equipment_categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.assistance_request_equipment_categories_id_seq OWNED BY public.assistance_request_equipment_categories.id;


--
-- TOC entry 267 (class 1259 OID 16739)
-- Name: assistance_request_materials; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.assistance_request_materials (
    id integer NOT NULL,
    quantity integer NOT NULL,
    assistance_request_id integer NOT NULL,
    material_id integer NOT NULL,
    price double precision DEFAULT 0.0 NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.assistance_request_materials OWNER TO postgres;

--
-- TOC entry 266 (class 1259 OID 16738)
-- Name: assistance_request_materials_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.assistance_request_materials_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.assistance_request_materials_id_seq OWNER TO postgres;

--
-- TOC entry 5515 (class 0 OID 0)
-- Dependencies: 266
-- Name: assistance_request_materials_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.assistance_request_materials_id_seq OWNED BY public.assistance_request_materials.id;


--
-- TOC entry 263 (class 1259 OID 16700)
-- Name: assistance_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.assistance_requests (
    id integer NOT NULL,
    code text NOT NULL,
    running_number text DEFAULT '000'::text NOT NULL,
    request_date timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    fiscal_year_snapshot text NOT NULL,
    facility_id integer NOT NULL,
    fiscal_year_id integer NOT NULL,
    patient_id integer NOT NULL,
    facility_staff_id integer NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.assistance_requests OWNER TO postgres;

--
-- TOC entry 262 (class 1259 OID 16699)
-- Name: assistance_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.assistance_requests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.assistance_requests_id_seq OWNER TO postgres;

--
-- TOC entry 5516 (class 0 OID 0)
-- Dependencies: 262
-- Name: assistance_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.assistance_requests_id_seq OWNED BY public.assistance_requests.id;


--
-- TOC entry 281 (class 1259 OID 16837)
-- Name: disability_types; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.disability_types (
    id integer NOT NULL,
    name text NOT NULL
);


ALTER TABLE public.disability_types OWNER TO postgres;

--
-- TOC entry 280 (class 1259 OID 16836)
-- Name: disability_types_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.disability_types_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.disability_types_id_seq OWNER TO postgres;

--
-- TOC entry 5517 (class 0 OID 0)
-- Dependencies: 280
-- Name: disability_types_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.disability_types_id_seq OWNED BY public.disability_types.id;


--
-- TOC entry 247 (class 1259 OID 16573)
-- Name: equipment_categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.equipment_categories (
    id integer NOT NULL,
    code text,
    name text NOT NULL,
    unit text NOT NULL,
    type_id integer NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.equipment_categories OWNER TO postgres;

--
-- TOC entry 246 (class 1259 OID 16572)
-- Name: equipment_categories_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.equipment_categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.equipment_categories_id_seq OWNER TO postgres;

--
-- TOC entry 5518 (class 0 OID 0)
-- Dependencies: 246
-- Name: equipment_categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.equipment_categories_id_seq OWNED BY public.equipment_categories.id;


--
-- TOC entry 251 (class 1259 OID 16608)
-- Name: equipment_images; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.equipment_images (
    id integer NOT NULL,
    url text NOT NULL,
    "order" integer DEFAULT 0 NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    equipment_id integer NOT NULL
);


ALTER TABLE public.equipment_images OWNER TO postgres;

--
-- TOC entry 250 (class 1259 OID 16607)
-- Name: equipment_images_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.equipment_images_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.equipment_images_id_seq OWNER TO postgres;

--
-- TOC entry 5519 (class 0 OID 0)
-- Dependencies: 250
-- Name: equipment_images_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.equipment_images_id_seq OWNED BY public.equipment_images.id;


--
-- TOC entry 243 (class 1259 OID 16547)
-- Name: equipment_statuses; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.equipment_statuses (
    id integer NOT NULL,
    name text NOT NULL,
    label text NOT NULL
);


ALTER TABLE public.equipment_statuses OWNER TO postgres;

--
-- TOC entry 242 (class 1259 OID 16546)
-- Name: equipment_statuses_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.equipment_statuses_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.equipment_statuses_id_seq OWNER TO postgres;

--
-- TOC entry 5520 (class 0 OID 0)
-- Dependencies: 242
-- Name: equipment_statuses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.equipment_statuses_id_seq OWNED BY public.equipment_statuses.id;


--
-- TOC entry 245 (class 1259 OID 16559)
-- Name: equipment_types; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.equipment_types (
    id integer NOT NULL,
    name text NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.equipment_types OWNER TO postgres;

--
-- TOC entry 244 (class 1259 OID 16558)
-- Name: equipment_types_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.equipment_types_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.equipment_types_id_seq OWNER TO postgres;

--
-- TOC entry 5521 (class 0 OID 0)
-- Dependencies: 244
-- Name: equipment_types_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.equipment_types_id_seq OWNED BY public.equipment_types.id;


--
-- TOC entry 249 (class 1259 OID 16589)
-- Name: equipments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.equipments (
    id integer NOT NULL,
    code text NOT NULL,
    "order" text NOT NULL,
    fiscal_year text NOT NULL,
    equipment_type_id integer NOT NULL,
    category_id integer NOT NULL,
    status_id integer NOT NULL,
    facility_id integer,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.equipments OWNER TO postgres;

--
-- TOC entry 248 (class 1259 OID 16588)
-- Name: equipments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.equipments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.equipments_id_seq OWNER TO postgres;

--
-- TOC entry 5522 (class 0 OID 0)
-- Dependencies: 248
-- Name: equipments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.equipments_id_seq OWNED BY public.equipments.id;


--
-- TOC entry 239 (class 1259 OID 16522)
-- Name: facilities; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.facilities (
    id integer NOT NULL,
    name text NOT NULL,
    code text,
    province_id integer NOT NULL,
    amphoe_id integer NOT NULL,
    tambon_id integer,
    latitude double precision,
    longitude double precision
);


ALTER TABLE public.facilities OWNER TO postgres;

--
-- TOC entry 238 (class 1259 OID 16521)
-- Name: facilities_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.facilities_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.facilities_id_seq OWNER TO postgres;

--
-- TOC entry 5523 (class 0 OID 0)
-- Dependencies: 238
-- Name: facilities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.facilities_id_seq OWNED BY public.facilities.id;


--
-- TOC entry 261 (class 1259 OID 16685)
-- Name: fiscal_year_equipment_category_assignments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.fiscal_year_equipment_category_assignments (
    id integer NOT NULL,
    fiscal_year_id integer CONSTRAINT fiscal_year_equipment_category_assignme_fiscal_year_id_not_null NOT NULL,
    equipment_category_id integer CONSTRAINT fiscal_year_equipment_category_a_equipment_category_id_not_null NOT NULL,
    price double precision DEFAULT 0.0 NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.fiscal_year_equipment_category_assignments OWNER TO postgres;

--
-- TOC entry 260 (class 1259 OID 16684)
-- Name: fiscal_year_equipment_category_assignments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.fiscal_year_equipment_category_assignments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.fiscal_year_equipment_category_assignments_id_seq OWNER TO postgres;

--
-- TOC entry 5524 (class 0 OID 0)
-- Dependencies: 260
-- Name: fiscal_year_equipment_category_assignments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.fiscal_year_equipment_category_assignments_id_seq OWNED BY public.fiscal_year_equipment_category_assignments.id;


--
-- TOC entry 259 (class 1259 OID 16668)
-- Name: fiscal_year_material_assignments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.fiscal_year_material_assignments (
    id integer NOT NULL,
    fiscal_year_id integer NOT NULL,
    material_id integer NOT NULL,
    price double precision DEFAULT 0.0 NOT NULL,
    assigned_quantity integer DEFAULT 0 NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.fiscal_year_material_assignments OWNER TO postgres;

--
-- TOC entry 258 (class 1259 OID 16667)
-- Name: fiscal_year_material_assignments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.fiscal_year_material_assignments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.fiscal_year_material_assignments_id_seq OWNER TO postgres;

--
-- TOC entry 5525 (class 0 OID 0)
-- Dependencies: 258
-- Name: fiscal_year_material_assignments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.fiscal_year_material_assignments_id_seq OWNED BY public.fiscal_year_material_assignments.id;


--
-- TOC entry 257 (class 1259 OID 16654)
-- Name: fiscal_years; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.fiscal_years (
    id integer NOT NULL,
    year text NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.fiscal_years OWNER TO postgres;

--
-- TOC entry 256 (class 1259 OID 16653)
-- Name: fiscal_years_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.fiscal_years_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.fiscal_years_id_seq OWNER TO postgres;

--
-- TOC entry 5526 (class 0 OID 0)
-- Dependencies: 256
-- Name: fiscal_years_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.fiscal_years_id_seq OWNED BY public.fiscal_years.id;


--
-- TOC entry 285 (class 1259 OID 16861)
-- Name: households; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.households (
    id integer NOT NULL,
    household_code text NOT NULL,
    house_no text,
    moo text,
    photo_url text,
    alley text,
    road text,
    lat double precision,
    lng double precision,
    province_id integer,
    amphoe_id integer,
    tambon_id integer,
    village_id integer,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.households OWNER TO postgres;

--
-- TOC entry 284 (class 1259 OID 16860)
-- Name: households_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.households_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.households_id_seq OWNER TO postgres;

--
-- TOC entry 5527 (class 0 OID 0)
-- Dependencies: 284
-- Name: households_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.households_id_seq OWNED BY public.households.id;


--
-- TOC entry 255 (class 1259 OID 16639)
-- Name: material_inventories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.material_inventories (
    id integer NOT NULL,
    material_id integer NOT NULL,
    facility_id integer NOT NULL,
    quantity integer DEFAULT 0 NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.material_inventories OWNER TO postgres;

--
-- TOC entry 254 (class 1259 OID 16638)
-- Name: material_inventories_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.material_inventories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.material_inventories_id_seq OWNER TO postgres;

--
-- TOC entry 5528 (class 0 OID 0)
-- Dependencies: 254
-- Name: material_inventories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.material_inventories_id_seq OWNED BY public.material_inventories.id;


--
-- TOC entry 253 (class 1259 OID 16624)
-- Name: materials; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.materials (
    id integer NOT NULL,
    name text NOT NULL,
    unit text NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.materials OWNER TO postgres;

--
-- TOC entry 252 (class 1259 OID 16623)
-- Name: materials_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.materials_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.materials_id_seq OWNER TO postgres;

--
-- TOC entry 5529 (class 0 OID 0)
-- Dependencies: 252
-- Name: materials_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.materials_id_seq OWNED BY public.materials.id;


--
-- TOC entry 283 (class 1259 OID 16848)
-- Name: members; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.members (
    id integer NOT NULL,
    prefix_id integer,
    first_name text,
    last_name text,
    citizen_id character varying(13),
    phone text,
    birth_date timestamp(3) without time zone,
    moo text,
    alley text,
    road text,
    sex_id integer,
    province_id integer,
    amphoe_id integer,
    tambon_id integer,
    village_id integer,
    data_source text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    household_id integer
);


ALTER TABLE public.members OWNER TO postgres;

--
-- TOC entry 282 (class 1259 OID 16847)
-- Name: members_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.members_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.members_id_seq OWNER TO postgres;

--
-- TOC entry 5530 (class 0 OID 0)
-- Dependencies: 282
-- Name: members_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.members_id_seq OWNED BY public.members.id;


--
-- TOC entry 279 (class 1259 OID 16826)
-- Name: patient_types; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.patient_types (
    id integer NOT NULL,
    name text NOT NULL
);


ALTER TABLE public.patient_types OWNER TO postgres;

--
-- TOC entry 278 (class 1259 OID 16825)
-- Name: patient_types_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.patient_types_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.patient_types_id_seq OWNER TO postgres;

--
-- TOC entry 5531 (class 0 OID 0)
-- Dependencies: 278
-- Name: patient_types_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.patient_types_id_seq OWNED BY public.patient_types.id;


--
-- TOC entry 229 (class 1259 OID 16457)
-- Name: permissions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.permissions (
    id integer NOT NULL,
    name text NOT NULL,
    description text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.permissions OWNER TO postgres;

--
-- TOC entry 228 (class 1259 OID 16456)
-- Name: permissions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.permissions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.permissions_id_seq OWNER TO postgres;

--
-- TOC entry 5532 (class 0 OID 0)
-- Dependencies: 228
-- Name: permissions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.permissions_id_seq OWNED BY public.permissions.id;


--
-- TOC entry 237 (class 1259 OID 16511)
-- Name: positions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.positions (
    id integer NOT NULL,
    name text NOT NULL
);


ALTER TABLE public.positions OWNER TO postgres;

--
-- TOC entry 236 (class 1259 OID 16510)
-- Name: positions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.positions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.positions_id_seq OWNER TO postgres;

--
-- TOC entry 5533 (class 0 OID 0)
-- Dependencies: 236
-- Name: positions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.positions_id_seq OWNED BY public.positions.id;


--
-- TOC entry 275 (class 1259 OID 16804)
-- Name: prefixes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.prefixes (
    id integer NOT NULL,
    name text NOT NULL
);


ALTER TABLE public.prefixes OWNER TO postgres;

--
-- TOC entry 274 (class 1259 OID 16803)
-- Name: prefixes_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.prefixes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.prefixes_id_seq OWNER TO postgres;

--
-- TOC entry 5534 (class 0 OID 0)
-- Dependencies: 274
-- Name: prefixes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.prefixes_id_seq OWNED BY public.prefixes.id;


--
-- TOC entry 221 (class 1259 OID 16406)
-- Name: provinces; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.provinces (
    id integer NOT NULL,
    code text NOT NULL,
    name text NOT NULL
);


ALTER TABLE public.provinces OWNER TO postgres;

--
-- TOC entry 220 (class 1259 OID 16405)
-- Name: provinces_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.provinces_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.provinces_id_seq OWNER TO postgres;

--
-- TOC entry 5535 (class 0 OID 0)
-- Dependencies: 220
-- Name: provinces_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.provinces_id_seq OWNED BY public.provinces.id;


--
-- TOC entry 271 (class 1259 OID 16770)
-- Name: purchase_order_equipment_categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.purchase_order_equipment_categories (
    id integer NOT NULL,
    quantity integer NOT NULL,
    purchase_order_id integer NOT NULL,
    equipment_category_id integer CONSTRAINT purchase_order_equipment_categor_equipment_category_id_not_null NOT NULL,
    facility_id integer NOT NULL,
    price double precision DEFAULT 0.0 NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.purchase_order_equipment_categories OWNER TO postgres;

--
-- TOC entry 270 (class 1259 OID 16769)
-- Name: purchase_order_equipment_categories_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.purchase_order_equipment_categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.purchase_order_equipment_categories_id_seq OWNER TO postgres;

--
-- TOC entry 5536 (class 0 OID 0)
-- Dependencies: 270
-- Name: purchase_order_equipment_categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.purchase_order_equipment_categories_id_seq OWNED BY public.purchase_order_equipment_categories.id;


--
-- TOC entry 273 (class 1259 OID 16787)
-- Name: purchase_order_materials; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.purchase_order_materials (
    id integer NOT NULL,
    quantity integer NOT NULL,
    purchase_order_id integer NOT NULL,
    material_id integer NOT NULL,
    facility_id integer NOT NULL,
    price double precision DEFAULT 0.0 NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.purchase_order_materials OWNER TO postgres;

--
-- TOC entry 272 (class 1259 OID 16786)
-- Name: purchase_order_materials_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.purchase_order_materials_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.purchase_order_materials_id_seq OWNER TO postgres;

--
-- TOC entry 5537 (class 0 OID 0)
-- Dependencies: 272
-- Name: purchase_order_materials_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.purchase_order_materials_id_seq OWNED BY public.purchase_order_materials.id;


--
-- TOC entry 269 (class 1259 OID 16755)
-- Name: purchase_orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.purchase_orders (
    id integer NOT NULL,
    order_number text NOT NULL,
    fiscal_year_snapshot text NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.purchase_orders OWNER TO postgres;

--
-- TOC entry 268 (class 1259 OID 16754)
-- Name: purchase_orders_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.purchase_orders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.purchase_orders_id_seq OWNER TO postgres;

--
-- TOC entry 5538 (class 0 OID 0)
-- Dependencies: 268
-- Name: purchase_orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.purchase_orders_id_seq OWNED BY public.purchase_orders.id;


--
-- TOC entry 233 (class 1259 OID 16487)
-- Name: role_permissions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.role_permissions (
    role_id integer NOT NULL,
    permission_id integer NOT NULL
);


ALTER TABLE public.role_permissions OWNER TO postgres;

--
-- TOC entry 231 (class 1259 OID 16470)
-- Name: roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.roles (
    id integer NOT NULL,
    name text NOT NULL
);


ALTER TABLE public.roles OWNER TO postgres;

--
-- TOC entry 230 (class 1259 OID 16469)
-- Name: roles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.roles_id_seq OWNER TO postgres;

--
-- TOC entry 5539 (class 0 OID 0)
-- Dependencies: 230
-- Name: roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.roles_id_seq OWNED BY public.roles.id;


--
-- TOC entry 241 (class 1259 OID 16535)
-- Name: service_areas; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.service_areas (
    id integer NOT NULL,
    facility_id integer NOT NULL,
    tambon_id integer,
    village_id integer,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.service_areas OWNER TO postgres;

--
-- TOC entry 240 (class 1259 OID 16534)
-- Name: service_areas_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.service_areas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.service_areas_id_seq OWNER TO postgres;

--
-- TOC entry 5540 (class 0 OID 0)
-- Dependencies: 240
-- Name: service_areas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.service_areas_id_seq OWNED BY public.service_areas.id;


--
-- TOC entry 277 (class 1259 OID 16815)
-- Name: sexes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sexes (
    id integer NOT NULL,
    name text NOT NULL
);


ALTER TABLE public.sexes OWNER TO postgres;

--
-- TOC entry 276 (class 1259 OID 16814)
-- Name: sexes_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.sexes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.sexes_id_seq OWNER TO postgres;

--
-- TOC entry 5541 (class 0 OID 0)
-- Dependencies: 276
-- Name: sexes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.sexes_id_seq OWNED BY public.sexes.id;


--
-- TOC entry 287 (class 1259 OID 16875)
-- Name: surveys; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.surveys (
    id integer NOT NULL,
    survey_year text NOT NULL,
    survey_round integer NOT NULL,
    survey_date timestamp(3) without time zone,
    member_id integer NOT NULL,
    patient_type_id integer,
    disability_type_id integer,
    congenital_disease text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.surveys OWNER TO postgres;

--
-- TOC entry 286 (class 1259 OID 16874)
-- Name: surveys_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.surveys_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.surveys_id_seq OWNER TO postgres;

--
-- TOC entry 5542 (class 0 OID 0)
-- Dependencies: 286
-- Name: surveys_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.surveys_id_seq OWNED BY public.surveys.id;


--
-- TOC entry 225 (class 1259 OID 16431)
-- Name: tambons; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tambons (
    id integer NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    amphoe_id integer NOT NULL
);


ALTER TABLE public.tambons OWNER TO postgres;

--
-- TOC entry 224 (class 1259 OID 16430)
-- Name: tambons_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.tambons_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tambons_id_seq OWNER TO postgres;

--
-- TOC entry 5543 (class 0 OID 0)
-- Dependencies: 224
-- Name: tambons_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.tambons_id_seq OWNED BY public.tambons.id;


--
-- TOC entry 232 (class 1259 OID 16480)
-- Name: user_roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_roles (
    user_id integer NOT NULL,
    role_id integer NOT NULL
);


ALTER TABLE public.user_roles OWNER TO postgres;

--
-- TOC entry 235 (class 1259 OID 16495)
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username text NOT NULL,
    password text NOT NULL,
    fname text NOT NULL,
    lname text NOT NULL,
    phone text,
    email text,
    is_active boolean DEFAULT true NOT NULL,
    prefix_id integer,
    position_id integer,
    facility_id integer
);


ALTER TABLE public.users OWNER TO postgres;

--
-- TOC entry 234 (class 1259 OID 16494)
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- TOC entry 5544 (class 0 OID 0)
-- Dependencies: 234
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- TOC entry 227 (class 1259 OID 16444)
-- Name: villages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.villages (
    id integer NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    moo integer NOT NULL,
    tambon_id integer
);


ALTER TABLE public.villages OWNER TO postgres;

--
-- TOC entry 226 (class 1259 OID 16443)
-- Name: villages_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.villages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.villages_id_seq OWNER TO postgres;

--
-- TOC entry 5545 (class 0 OID 0)
-- Dependencies: 226
-- Name: villages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.villages_id_seq OWNED BY public.villages.id;


--
-- TOC entry 5031 (class 2604 OID 16421)
-- Name: amphoes id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.amphoes ALTER COLUMN id SET DEFAULT nextval('public.amphoes_id_seq'::regclass);


--
-- TOC entry 5071 (class 2604 OID 16726)
-- Name: assistance_request_equipment_categories id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assistance_request_equipment_categories ALTER COLUMN id SET DEFAULT nextval('public.assistance_request_equipment_categories_id_seq'::regclass);


--
-- TOC entry 5074 (class 2604 OID 16742)
-- Name: assistance_request_materials id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assistance_request_materials ALTER COLUMN id SET DEFAULT nextval('public.assistance_request_materials_id_seq'::regclass);


--
-- TOC entry 5067 (class 2604 OID 16703)
-- Name: assistance_requests id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assistance_requests ALTER COLUMN id SET DEFAULT nextval('public.assistance_requests_id_seq'::regclass);


--
-- TOC entry 5088 (class 2604 OID 16840)
-- Name: disability_types id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.disability_types ALTER COLUMN id SET DEFAULT nextval('public.disability_types_id_seq'::regclass);


--
-- TOC entry 5046 (class 2604 OID 16576)
-- Name: equipment_categories id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment_categories ALTER COLUMN id SET DEFAULT nextval('public.equipment_categories_id_seq'::regclass);


--
-- TOC entry 5050 (class 2604 OID 16611)
-- Name: equipment_images id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment_images ALTER COLUMN id SET DEFAULT nextval('public.equipment_images_id_seq'::regclass);


--
-- TOC entry 5043 (class 2604 OID 16550)
-- Name: equipment_statuses id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment_statuses ALTER COLUMN id SET DEFAULT nextval('public.equipment_statuses_id_seq'::regclass);


--
-- TOC entry 5044 (class 2604 OID 16562)
-- Name: equipment_types id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment_types ALTER COLUMN id SET DEFAULT nextval('public.equipment_types_id_seq'::regclass);


--
-- TOC entry 5048 (class 2604 OID 16592)
-- Name: equipments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipments ALTER COLUMN id SET DEFAULT nextval('public.equipments_id_seq'::regclass);


--
-- TOC entry 5040 (class 2604 OID 16525)
-- Name: facilities id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.facilities ALTER COLUMN id SET DEFAULT nextval('public.facilities_id_seq'::regclass);


--
-- TOC entry 5064 (class 2604 OID 16688)
-- Name: fiscal_year_equipment_category_assignments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fiscal_year_equipment_category_assignments ALTER COLUMN id SET DEFAULT nextval('public.fiscal_year_equipment_category_assignments_id_seq'::regclass);


--
-- TOC entry 5060 (class 2604 OID 16671)
-- Name: fiscal_year_material_assignments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fiscal_year_material_assignments ALTER COLUMN id SET DEFAULT nextval('public.fiscal_year_material_assignments_id_seq'::regclass);


--
-- TOC entry 5058 (class 2604 OID 16657)
-- Name: fiscal_years id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fiscal_years ALTER COLUMN id SET DEFAULT nextval('public.fiscal_years_id_seq'::regclass);


--
-- TOC entry 5091 (class 2604 OID 16864)
-- Name: households id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.households ALTER COLUMN id SET DEFAULT nextval('public.households_id_seq'::regclass);


--
-- TOC entry 5055 (class 2604 OID 16642)
-- Name: material_inventories id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.material_inventories ALTER COLUMN id SET DEFAULT nextval('public.material_inventories_id_seq'::regclass);


--
-- TOC entry 5053 (class 2604 OID 16627)
-- Name: materials id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.materials ALTER COLUMN id SET DEFAULT nextval('public.materials_id_seq'::regclass);


--
-- TOC entry 5089 (class 2604 OID 16851)
-- Name: members id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.members ALTER COLUMN id SET DEFAULT nextval('public.members_id_seq'::regclass);


--
-- TOC entry 5087 (class 2604 OID 16829)
-- Name: patient_types id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patient_types ALTER COLUMN id SET DEFAULT nextval('public.patient_types_id_seq'::regclass);


--
-- TOC entry 5034 (class 2604 OID 16460)
-- Name: permissions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.permissions ALTER COLUMN id SET DEFAULT nextval('public.permissions_id_seq'::regclass);


--
-- TOC entry 5039 (class 2604 OID 16514)
-- Name: positions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.positions ALTER COLUMN id SET DEFAULT nextval('public.positions_id_seq'::regclass);


--
-- TOC entry 5085 (class 2604 OID 16807)
-- Name: prefixes id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prefixes ALTER COLUMN id SET DEFAULT nextval('public.prefixes_id_seq'::regclass);


--
-- TOC entry 5030 (class 2604 OID 16409)
-- Name: provinces id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.provinces ALTER COLUMN id SET DEFAULT nextval('public.provinces_id_seq'::regclass);


--
-- TOC entry 5079 (class 2604 OID 16773)
-- Name: purchase_order_equipment_categories id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.purchase_order_equipment_categories ALTER COLUMN id SET DEFAULT nextval('public.purchase_order_equipment_categories_id_seq'::regclass);


--
-- TOC entry 5082 (class 2604 OID 16790)
-- Name: purchase_order_materials id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.purchase_order_materials ALTER COLUMN id SET DEFAULT nextval('public.purchase_order_materials_id_seq'::regclass);


--
-- TOC entry 5077 (class 2604 OID 16758)
-- Name: purchase_orders id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.purchase_orders ALTER COLUMN id SET DEFAULT nextval('public.purchase_orders_id_seq'::regclass);


--
-- TOC entry 5036 (class 2604 OID 16473)
-- Name: roles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles ALTER COLUMN id SET DEFAULT nextval('public.roles_id_seq'::regclass);


--
-- TOC entry 5041 (class 2604 OID 16538)
-- Name: service_areas id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.service_areas ALTER COLUMN id SET DEFAULT nextval('public.service_areas_id_seq'::regclass);


--
-- TOC entry 5086 (class 2604 OID 16818)
-- Name: sexes id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sexes ALTER COLUMN id SET DEFAULT nextval('public.sexes_id_seq'::regclass);


--
-- TOC entry 5093 (class 2604 OID 16878)
-- Name: surveys id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.surveys ALTER COLUMN id SET DEFAULT nextval('public.surveys_id_seq'::regclass);


--
-- TOC entry 5032 (class 2604 OID 16434)
-- Name: tambons id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tambons ALTER COLUMN id SET DEFAULT nextval('public.tambons_id_seq'::regclass);


--
-- TOC entry 5037 (class 2604 OID 16498)
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- TOC entry 5033 (class 2604 OID 16447)
-- Name: villages id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.villages ALTER COLUMN id SET DEFAULT nextval('public.villages_id_seq'::regclass);


--
-- TOC entry 5439 (class 0 OID 16391)
-- Dependencies: 219
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
72c7cb19-f7b9-4ff2-bce1-0da3b77863db	8301547a4f54f4f83aff30db3a0207d743438cd928b3bac552f5df4371c2fee2	2026-02-03 17:33:38.55595+07	20260203103338_123	\N	\N	2026-02-03 17:33:38.299287+07	1
\.


--
-- TOC entry 5443 (class 0 OID 16418)
-- Dependencies: 223
-- Data for Name: amphoes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.amphoes (id, code, name, province_id) FROM stdin;
1	4701	เมืองสกลนคร	1
2	4702	กุสุมาลย์	1
3	4703	กุดบาก	1
4	4704	พรรณานิคม	1
5	4705	พังโคน	1
6	4706	วาริชภูมิ	1
7	4707	นิคมน้ำอูน	1
8	4708	วานรนิวาส	1
9	4709	คำตากล้า	1
10	4710	บ้านม่วง	1
11	4711	อากาศอำนวย	1
12	4712	สว่างแดนดิน	1
13	4713	ส่องดาว	1
14	4714	เต่างอย	1
15	4715	โคกศรีสุพรรณ	1
16	4716	เจริญศิลป์	1
17	4717	โพนนาแก้ว	1
18	4718	ภูพาน	1
\.


--
-- TOC entry 5485 (class 0 OID 16723)
-- Dependencies: 265
-- Data for Name: assistance_request_equipment_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.assistance_request_equipment_categories (id, quantity, assistance_request_id, equipment_category_id, price, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 5487 (class 0 OID 16739)
-- Dependencies: 267
-- Data for Name: assistance_request_materials; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.assistance_request_materials (id, quantity, assistance_request_id, material_id, price, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 5483 (class 0 OID 16700)
-- Dependencies: 263
-- Data for Name: assistance_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.assistance_requests (id, code, running_number, request_date, fiscal_year_snapshot, facility_id, fiscal_year_id, patient_id, facility_staff_id, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 5501 (class 0 OID 16837)
-- Dependencies: 281
-- Data for Name: disability_types; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.disability_types (id, name) FROM stdin;
1	พิการทางการเห็น
2	พิการทางการได้ยินหรือสื่อความหมาย
3	พิการทางการเคลื่อนไหวหรือทางร่างกาย
4	พิการทางจิตใจหรือพฤติกรรม
5	พิการทางสติปัญญา
6	พิการทางการเรียนรู้
7	พิการทางออทิสติก
\.


--
-- TOC entry 5467 (class 0 OID 16573)
-- Dependencies: 247
-- Data for Name: equipment_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.equipment_categories (id, code, name, unit, type_id, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 5471 (class 0 OID 16608)
-- Dependencies: 251
-- Data for Name: equipment_images; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.equipment_images (id, url, "order", created_at, equipment_id) FROM stdin;
\.


--
-- TOC entry 5463 (class 0 OID 16547)
-- Dependencies: 243
-- Data for Name: equipment_statuses; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.equipment_statuses (id, name, label) FROM stdin;
\.


--
-- TOC entry 5465 (class 0 OID 16559)
-- Dependencies: 245
-- Data for Name: equipment_types; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.equipment_types (id, name, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 5469 (class 0 OID 16589)
-- Dependencies: 249
-- Data for Name: equipments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.equipments (id, code, "order", fiscal_year, equipment_type_id, category_id, status_id, facility_id, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 5459 (class 0 OID 16522)
-- Dependencies: 239
-- Data for Name: facilities; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.facilities (id, name, code, province_id, amphoe_id, tambon_id, latitude, longitude) FROM stdin;
1	รพ.สต.บ้านขแมร์	55555	1	1	98	17.19065087232478	104.0673065185547
\.


--
-- TOC entry 5481 (class 0 OID 16685)
-- Dependencies: 261
-- Data for Name: fiscal_year_equipment_category_assignments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.fiscal_year_equipment_category_assignments (id, fiscal_year_id, equipment_category_id, price, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 5479 (class 0 OID 16668)
-- Dependencies: 259
-- Data for Name: fiscal_year_material_assignments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.fiscal_year_material_assignments (id, fiscal_year_id, material_id, price, assigned_quantity, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 5477 (class 0 OID 16654)
-- Dependencies: 257
-- Data for Name: fiscal_years; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.fiscal_years (id, year, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 5505 (class 0 OID 16861)
-- Dependencies: 285
-- Data for Name: households; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.households (id, household_code, house_no, moo, photo_url, alley, road, lat, lng, province_id, amphoe_id, tambon_id, village_id, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 5475 (class 0 OID 16639)
-- Dependencies: 255
-- Data for Name: material_inventories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.material_inventories (id, material_id, facility_id, quantity, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 5473 (class 0 OID 16624)
-- Dependencies: 253
-- Data for Name: materials; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.materials (id, name, unit, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 5503 (class 0 OID 16848)
-- Dependencies: 283
-- Data for Name: members; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.members (id, prefix_id, first_name, last_name, citizen_id, phone, birth_date, moo, alley, road, sex_id, province_id, amphoe_id, tambon_id, village_id, data_source, created_at, updated_at, household_id) FROM stdin;
\.


--
-- TOC entry 5499 (class 0 OID 16826)
-- Dependencies: 279
-- Data for Name: patient_types; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.patient_types (id, name) FROM stdin;
1	ปกติ
2	ผู้พิการ
3	กึ่งเฉียบพลัน
4	ภาวะพึ่งพิง
5	ผู้สูงอายุ
\.


--
-- TOC entry 5449 (class 0 OID 16457)
-- Dependencies: 229
-- Data for Name: permissions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.permissions (id, name, description, created_at) FROM stdin;
1	facility:view	\N	2026-01-22 11:25:04.999
2	facility:create	\N	2026-01-22 11:25:05.048
3	facility:update	\N	2026-01-22 11:25:05.122
4	facility_admin:view	\N	2026-01-22 11:25:05.171
5	facility_admin:create	\N	2026-01-22 11:25:05.22
6	facility_admin:update	\N	2026-01-22 11:25:05.263
7	facility_staff:view	\N	2026-01-22 11:25:05.319
8	facility_staff:create	\N	2026-01-22 11:25:05.383
9	facility_staff:update	\N	2026-01-22 11:25:05.441
10	equipment:view	\N	2026-01-22 11:25:05.497
11	equipment:create	\N	2026-01-22 11:25:05.544
12	equipment:update	\N	2026-01-22 11:25:05.611
13	equipment_category:view	\N	2026-01-22 11:25:05.658
14	equipment_category:create	\N	2026-01-22 11:25:05.708
15	equipment_category:update	\N	2026-01-22 11:25:05.751
16	equipment_type:view	\N	2026-01-22 11:25:05.825
17	equipment_type:create	\N	2026-01-22 11:25:05.885
18	equipment_type:update	\N	2026-01-22 11:25:05.948
19	material:view	\N	2026-01-22 11:25:06.043
20	material:create	\N	2026-01-22 11:25:06.095
21	material:update	\N	2026-01-22 11:25:06.165
22	fiscal_year:view	\N	2026-01-22 11:25:06.224
23	fiscal_year:create	\N	2026-01-22 11:25:06.28
25	fiscal_year_equipment_category:view	\N	2026-01-22 11:25:06.395
26	fiscal_year_equipment_category:create	\N	2026-01-22 11:25:06.457
27	fiscal_year_equipment_category:update	\N	2026-01-22 11:25:06.524
28	fiscal_year_equipment_category:delete	\N	2026-01-22 11:25:06.607
29	fiscal_year_material:view	\N	2026-01-22 11:25:06.706
30	fiscal_year_material:create	\N	2026-01-22 11:25:06.768
31	fiscal_year_material:update	\N	2026-01-22 11:25:06.847
32	fiscal_year_material:delete	\N	2026-01-22 11:25:06.919
33	survey:view	\N	2026-01-22 11:25:07.003
34	survey:create	\N	2026-01-22 11:25:07.082
35	survey:update	\N	2026-01-22 11:25:07.181
37	assistance_request:view	\N	2026-01-22 11:25:07.301
38	assistance_request:create	\N	2026-01-22 11:25:07.357
39	survey_requests:view	\N	2026-01-22 11:25:07.411
40	purchase_order:view	\N	2026-01-22 11:25:07.473
41	purchase_order:create	\N	2026-01-22 11:25:07.53
42	purchase_order:update	\N	2026-01-22 11:25:07.594
43	central_admin:dashboard_view	\N	2026-01-22 11:25:07.662
44	service_area:view	\N	2026-01-22 11:25:07.725
45	service_area:create	\N	2026-01-22 11:25:07.783
46	service_area:update	\N	2026-01-22 11:25:07.845
47	service_area:delete	\N	2026-01-22 11:25:07.902
48	facility_admin:dashboard_view	\N	2026-01-22 11:25:07.969
55	member:view	\N	2026-01-22 11:25:08.363
56	member:create	\N	2026-01-22 11:25:08.413
57	member:update	\N	2026-01-22 11:25:08.477
58	survey_requests:create	\N	2026-01-22 11:25:08.535
59	facility_staff:dashboard_view	\N	2026-01-22 11:25:08.584
60	member:verify	\N	2026-01-22 19:54:40.092
61	facility_fiscal_year:view	\N	2026-01-24 16:17:16.581
62	facility_fiscal_year:create	\N	2026-01-24 16:17:16.75
63	facility_fiscal_year:update	\N	2026-01-24 16:17:16.914
64	borrow_request:view	\N	2026-01-24 22:59:54.664
65	borrow_request:create	\N	2026-01-24 22:59:54.829
66	borrow_request:update	\N	2026-01-24 22:59:55.036
\.


--
-- TOC entry 5457 (class 0 OID 16511)
-- Dependencies: 237
-- Data for Name: positions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.positions (id, name) FROM stdin;
1	แพทย์
2	นักกายภาพบำบัด
3	พยาบาล
4	นักวิชาการสาธารณสุข รพ.สต.
5	แพทย์แผนไทย
\.


--
-- TOC entry 5495 (class 0 OID 16804)
-- Dependencies: 275
-- Data for Name: prefixes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.prefixes (id, name) FROM stdin;
1	นาย
2	นาง
3	นางสาว
4	เด็กชาย
5	เด็กหญิง
\.


--
-- TOC entry 5441 (class 0 OID 16406)
-- Dependencies: 221
-- Data for Name: provinces; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.provinces (id, code, name) FROM stdin;
1	47	สกลนคร
\.


--
-- TOC entry 5491 (class 0 OID 16770)
-- Dependencies: 271
-- Data for Name: purchase_order_equipment_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.purchase_order_equipment_categories (id, quantity, purchase_order_id, equipment_category_id, facility_id, price, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 5493 (class 0 OID 16787)
-- Dependencies: 273
-- Data for Name: purchase_order_materials; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.purchase_order_materials (id, quantity, purchase_order_id, material_id, facility_id, price, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 5489 (class 0 OID 16755)
-- Dependencies: 269
-- Data for Name: purchase_orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.purchase_orders (id, order_number, fiscal_year_snapshot, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 5453 (class 0 OID 16487)
-- Dependencies: 233
-- Data for Name: role_permissions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.role_permissions (role_id, permission_id) FROM stdin;
1	1
1	2
1	3
1	4
1	5
1	6
1	7
1	8
1	9
1	10
1	11
1	12
1	13
1	14
1	15
1	16
1	17
1	18
1	19
1	20
1	21
1	22
1	23
1	25
1	26
1	27
1	28
1	29
1	30
1	31
1	32
1	61
1	62
1	63
1	33
1	34
1	35
1	37
1	38
1	39
1	40
1	41
1	42
1	64
1	65
1	66
1	43
2	1
2	3
2	7
2	8
2	9
2	10
2	11
2	12
2	19
2	20
2	21
2	44
2	45
2	46
2	47
2	33
2	34
2	35
2	37
2	48
3	1
3	10
3	11
3	12
3	55
3	56
3	57
3	60
3	33
3	34
3	35
3	37
3	38
3	39
3	58
3	64
3	65
3	66
3	61
3	59
\.


--
-- TOC entry 5451 (class 0 OID 16470)
-- Dependencies: 231
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.roles (id, name) FROM stdin;
1	CENTRAL_ADMIN
2	FACILITY_ADMIN
3	FACILITY_STAFF
\.


--
-- TOC entry 5461 (class 0 OID 16535)
-- Dependencies: 241
-- Data for Name: service_areas; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.service_areas (id, facility_id, tambon_id, village_id, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 5497 (class 0 OID 16815)
-- Dependencies: 277
-- Data for Name: sexes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sexes (id, name) FROM stdin;
1	ชาย
2	หญิง
\.


--
-- TOC entry 5507 (class 0 OID 16875)
-- Dependencies: 287
-- Data for Name: surveys; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.surveys (id, survey_year, survey_round, survey_date, member_id, patient_type_id, disability_type_id, congenital_disease, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 5445 (class 0 OID 16431)
-- Dependencies: 225
-- Data for Name: tambons; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tambons (id, code, name, amphoe_id) FROM stdin;
13	470204	โพธิไพศาล	2
14	470205	อุ่มจาน	2
15	470251	เทศบาลตำบล กุสุมาลย์	2
18	470305	กุดไห	3
19	470351	เทศบาลตำบล กุดบาก	3
20	470401	พรรณา	4
21	470402	วังยาง	4
22	470403	พอกน้อย	4
24	470405	ไร่	4
25	470406	ช้างมิ่ง	4
26	470407	นาใน	4
27	470408	สว่าง	4
28	470409	บะฮี	4
29	470410	เชิงชุม	4
110	470452	เทศบาลตำบล พรรณานิคม	4
30	470501	พังโคน	5
31	470502	ม่วงไข่	5
32	470503	แร่	5
33	470504	ไฮหย่อง	5
34	470505	ต้นผึ้ง	5
35	470551	เทศบาลตำบล พังโคน	5
36	470601	วาริชภูมิ	6
37	470602	ปลาโหล	6
38	470603	หนองลาด	6
39	470604	คำบ่อ	6
40	470605	ค้อเขียว	6
41	470652	เทศบาลตำบล วาริชภูมิ	6
42	470701	นิคมน้ำอูน	7
43	470702	หนองปลิง	7
44	470703	หนองบัว	7
45	470704	สุวรรณคาม	7
46	470801	วานรนิวาส	8
47	470802	เดื่อศรีคันไชย	8
48	470803	ขัวก่าย	8
49	470804	หนองสนม	8
50	470805	คูสะคาม	8
51	470806	ธาตุ	8
52	470807	หนองแวง	8
53	470808	ศรีวิชัย	8
54	470809	นาซอ	8
55	470810	อินทร์แปลง	8
56	470811	นาคำ	8
57	470812	คอนสวรรค์	8
58	470814	หนองแวงใต้	8
60	470901	คำตากล้า	9
61	470902	หนองบัวสิม	9
62	470903	นาแต้	9
63	470904	แพด	9
64	470951	เทศบาลตำบล คำตากล้า	9
65	471001	ม่วง	10
66	471002	มาย	10
67	471003	ดงหม้อทอง	10
68	471004	ดงเหนือ	10
69	471005	ดงหม้อทองใต้	10
70	471006	ห้วยหลัว	10
71	471007	โนนสะอาด	10
72	471008	หนองกวั่ง	10
73	471009	บ่อแก้ว	10
112	471051	เทศบาลตำบล บ้านม่วง	10
74	471101	อากาศ	11
75	471102	โพนแพง	11
76	471103	วาใหญ่	11
77	471104	โพนงาม	11
78	471105	ท่าก้อน	11
79	471106	นาฮี	11
80	471107	บะหว้า	11
81	471108	สามัคคีพัฒนา	11
82	471152	เทศบาลตำบล อากาศอำนวย	11
83	471201	สว่างแดนดิน	12
84	471203	คำสะอาด	12
85	471204	บ้านต้าย	12
86	471206	บงเหนือ	12
87	471207	โพนสูง	12
88	471208	โคกสี	12
89	471210	หนองหลวง	12
90	471211	บงใต้	12
91	471212	ค้อใต้	12
92	471213	พันนา	12
93	471214	แวง	12
94	471215	ทรายมูล	12
95	471216	ตาลโกน	12
96	471217	ตาลเนิ้ง	12
113	471220	ธาตุทอง	12
104	471802	หลุบเลา	18
105	471803	โคกภู	18
106	471804	กกปลาซิว	18
10	470201	กุสุมาลย์	2
11	470202	นาโพธิ์	2
12	470203	นาเพียง	2
16	470301	กุดบาก	3
17	470303	นาม่อง	3
23	470404	นาหัวบ่อ	4
119	471304	ปทุมวาปี	13
120	471401	เต่างอย	14
121	471402	บึงทวาย	14
122	471403	นาตาล	14
123	471404	จันทร์เพ็ญ	14
1	470112	ห้วยยาง	1
2	470113	พังขว้าง	1
3	470115	ดงมะไฟ	1
4	470116	ธาตุนาเวง	1
5	470117	เหล่าปอแดง	1
6	470118	หนองลาด	1
7	470120	ฮางโฮง	1
8	470121	โคกก่อง	1
9	470155	เทศบาลตำบล ท่าแร่	1
97	470102	ขมิ้น	1
98	470103	งิ้วด่อน	1
99	470104	โนนหอม	1
100	470106	เชียงเครือ	1
101	470107	ท่าแร่	1
102	470109	ม่วงลาย	1
103	470111	ดงชน	1
107	470101	ธาตุเชิงชุม (ในเขตเทศบาล)	1
108	470151	เทศบาลนคร สกลนคร	1
109	470154	เทศบาลตำบล ดงมะไฟ	1
59	470852	เทศบาลตำบล วานรนิวาส	8
111	470813	กุดเรือคำ	8
114	471221	บ้านถ่อน	12
115	471252	เทศบาลตำบล สว่างแดนดิน	12
116	471301	ส่องดาว	13
117	471302	ท่าศิลา	13
118	471303	วัฒนา	13
124	471501	ตองโขบ	15
125	471502	เหล่าโพนค้อ	15
126	471503	ด่านม่วงคำ	15
127	471504	แมดนาท่ม	15
128	471601	บ้านเหล่า	16
129	471602	เจริญศิลป์	16
130	471603	ทุ่งแก	16
131	471604	โคกศิลา	16
132	471605	หนองแปน	16
133	471651	เทศบาลตำบล เจริญศิลป์	16
134	471701	บ้านโพน	17
135	471702	นาแก้ว	17
136	471703	นาตงวัฒนา	17
137	471704	บ้านแป้น	17
138	471705	เชียงสือ	17
139	471801	สร้างค้อ	18
\.


--
-- TOC entry 5452 (class 0 OID 16480)
-- Dependencies: 232
-- Data for Name: user_roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.user_roles (user_id, role_id) FROM stdin;
1	1
\.


--
-- TOC entry 5455 (class 0 OID 16495)
-- Dependencies: 235
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, username, password, fname, lname, phone, email, is_active, prefix_id, position_id, facility_id) FROM stdin;
1	centraladmin	$argon2id$v=19$m=19456,t=2,p=1$LCF4u82Y9jnEZRHHb0NR/g$uJBXuShKlYvo+d7Lt1ALGFeKH7f1tB9Weyf1DQX9g1g	แอดมิน	ส่วนกลาง (อบจ.)	042000001	admin@sakon.go.th	t	\N	\N	\N
\.


--
-- TOC entry 5447 (class 0 OID 16444)
-- Dependencies: 227
-- Data for Name: villages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.villages (id, code, name, moo, tambon_id) FROM stdin;
1	4701020901	บ้าน ประชาสุขสันต์	9	97
2	4701021001	บ้าน พานพัฒนา	10	97
3	4701021101	บ้าน นาเรือง	11	97
4	4701021301	บ้าน ดงมะไฟสามัคคี	13	97
5	4701021401	บ้าน โคกเลาะกลาง	14	97
6	4701030101	บ้าน งิ้วด่อน	1	98
7	4701030201	บ้าน ทับสอ	2	98
8	4701030301	บ้าน คูสนาม	3	98
9	4701030401	บ้าน พังเม็ก	4	98
10	4701030501	บ้าน ดอนหมู	5	98
11	4701030601	บ้าน ดอนจ้อก้อ	6	98
12	4701030701	บ้าน โพธิ์ศรี	7	98
13	4701030801	บ้าน นายอ	8	98
14	4701030901	บ้าน โพนงาม	9	98
15	4701031001	บ้าน นามน	10	98
16	4701031101	บ้าน เหล่าพังผือ	11	98
17	4701031201	บ้าน กกกอก	12	98
18	4701031301	บ้าน ใหญ่นายอ	13	98
19	4701031401	บ้าน กกกอกใหม่	14	98
20	4701031501	บ้าน ธาตุดุมเหล่าทับ	15	98
21	4701031601	บ้าน งิ้วด่อนใหม่	16	98
22	4701040101	บ้าน ท่าเยี่ยม	1	99
23	4701040201	บ้าน โนนหอม	2	99
24	4701040301	บ้าน ไผ่ล้อม	3	99
25	4701040401	บ้าน ห้วยปลาใย	4	99
26	4701040501	บ้าน โพนนาไก่	5	99
27	4701040601	บ้าน ดงต้อง	6	99
28	4701040701	บ้าน แคมพุง	7	99
29	4701040901	บ้าน คำผักแพว	9	99
30	4701041001	บ้าน โพนยางคำ	10	99
31	4701041101	บ้าน โนนหอมใหม่	11	99
32	4701060101	บ้าน เชียงเครือ	1	100
33	4701060201	บ้าน โพนสวาง	2	100
34	4701060301	บ้าน ดอนเชียงบาน	3	100
35	4701060401	บ้าน หนองหอย	4	100
36	4701060501	บ้าน ดอนเชียงคูณ	5	100
37	4701060601	บ้าน หนองสนม	6	100
38	4701060701	บ้าน ป่าหว้าน	7	100
39	4701060801	บ้าน ทุ่งมน	8	100
40	4701060901	บ้าน โคกสว่าง	9	100
41	4701061001	บ้าน นาคำไฮ	10	100
42	4701061101	บ้าน โนนเบ็ญ	11	100
43	4701061201	บ้าน โนนศาลา	12	100
44	4701061301	บ้าน ดอนเชียงบาลใหญ่	13	100
45	4701061501	บ้าน ทุ่งมนพัฒนา	15	100
46	4701061701	บ้าน หนองหอยใหม่	17	100
47	4701070101	บ้าน ท่าแร่	1	101
48	4701070201	บ้าน พะโค	2	101
49	4701070301	บ้าน ท่าแร่เหนือ	3	101
50	4701070401	บ้าน หนองบัวทอง	4	101
51	4701070501	บ้าน ป่าพนาวัลย์	5	101
52	4701070601	บ้าน ท่าแร่สามัคคี	6	101
53	4701070701	บ้าน ท่าแร่พัฒนา	7	101
54	4701070801	บ้าน สร้างแก้วสมานมิตร	8	101
55	4701090101	บ้าน นาลาย	1	102
56	4701090201	บ้าน ดอนแก้ว	2	102
58	4701090401	บ้าน หนองห้าง	4	102
59	4701090501	บ้าน กุดจิก	5	102
60	4701090601	บ้าน ดอนเปลือย	6	102
61	4701090701	บ้าน ม่วงลาย	7	102
62	4701090801	บ้าน โคกลาย	8	102
63	4701090901	บ้าน ม่วงลาย	9	102
64	4701110101	บ้าน เหล่ามะแงว	1	103
65	4701110201	บ้าน ดงชน	2	103
66	4701110301	บ้าน แมด	3	103
67	4701110401	บ้าน กุดแข้	4	103
68	4701110501	บ้าน ทามไฮ	5	103
69	4701110601	บ้าน หนองมะเกลือ	6	103
70	4701110701	บ้าน เหล่าละโมง	7	103
71	4701110801	บ้าน โพนปอหู	8	103
72	4701110901	บ้าน ป่าแพง	9	103
73	4701111001	บ้าน ใหม่หนองมะเกลือ	10	103
74	4701120101	บ้าน ศรีวิชา	1	1
75	4701020201	บ้าน ขมิ้น	2	97
76	4701020301	บ้าน ผักขะย่า	3	97
77	4701020401	บ้าน โคกเลาะใหญ่	4	97
78	4701020501	บ้าน โคกเลาะน้อย	5	97
79	4701020601	บ้าน โพนบก	6	97
80	4701020701	บ้าน น้อยหัวคู	7	97
81	4701020801	บ้าน พาน	8	97
82	4701121201	บ้าน ลาดสมบูรณ์	12	1
83	4701121301	บ้าน คลองไผ่พัฒนา	13	1
84	4701121401	บ้าน หนองแฝกพัฒนา	14	1
85	4701121501	บ้าน ท่าวัดทุ่งพัฒนา	15	1
86	4701121601	บ้าน ลาดสมบูรณ์ใหม่	16	1
87	4701130101	บ้าน พังขว้างใต้	1	2
88	4701130201	บ้าน พังขว้างเหนือ	2	2
89	4701130301	บ้าน ดงขุมข้าว	3	2
90	4701130401	บ้าน ห้วยทราย	4	2
91	4701130501	บ้าน หนองยาง	5	2
92	4701130601	บ้าน ดงยอ	6	2
93	4701130701	บ้าน โนนชลประทาน	7	2
94	4701130801	บ้าน โนนสวรรค์	8	2
95	4701130901	บ้าน หนองปลาดุก	9	2
96	4701131001	บ้าน ดงสมบูรณ์	10	2
97	4701131101	บ้าน หนองบัวสามัคคี	11	2
98	4701131201	บ้าน กลาง	12	2
99	4701131301	บ้าน โนนสูง	13	2
100	4701131401	บ้าน ดงขุมข้าวใต้	14	2
101	4701150101	บ้าน ดงมะไฟ	1	3
102	4701150201	บ้าน โพนก้างปลา	2	3
103	4701150301	บ้าน ดงขวาง	3	3
104	4701150401	บ้าน นาแก	4	3
105	4701150501	บ้าน นากับแก้	5	3
106	4701150701	บ้าน หนองไผ่	7	3
107	4701150801	บ้าน โพนแดง	8	3
108	4701150901	บ้าน ดงน้อย	9	3
109	4701151001	บ้าน โนนสมบูรณ์	10	3
110	4701151101	บ้าน ดงมะไฟประชาพัฒนา	11	3
111	4701151201	บ้าน หนองไผ่	12	3
112	4701160101	บ้าน หนองบัวใหญ่	1	4
113	4701160201	บ้าน โคกสว่าง	2	4
114	4701160301	บ้าน รุ่งพัฒนา	3	4
115	4701160401	บ้าน ดงพัฒนา	4	4
116	4701160501	บ้าน มะขามป้อม	5	4
117	4701170101	บ้าน หนองแคน	1	5
118	4701170201	บ้าน หนองแดง	2	5
119	4701170301	บ้าน ท่าวัดเหนือ	3	5
120	4701170401	บ้าน กกส้มโฮง	4	5
121	4701170501	บ้าน หนองสระ	5	5
122	4701170601	บ้าน เหล่าปอแดง	6	5
123	4701170701	บ้าน หนองปลาน้อย	7	5
124	4701170801	บ้าน ดอนยาง	8	5
125	4701170901	บ้าน ท่าวัดใต้	9	5
126	4701171001	บ้าน ดอนกกยาง	10	5
127	4701171101	บ้าน ดอนยางใต้	11	5
128	4701171201	บ้าน กกกะพุง	12	5
129	4701180101	บ้าน นาหมาโป้	1	6
130	4701180201	บ้าน ท่าม่วง	2	6
131	4701120501	บ้าน บอน	5	1
132	4701180301	บ้าน ทุ่งมั่ง	3	6
133	4701180401	บ้าน ดอนแคน	4	6
134	4701180601	บ้าน หนองลาดน้อย	6	6
135	4701180701	บ้าน หนองลาด	7	6
136	4701180801	บ้าน หนองลาดใต้	8	6
137	4701180901	บ้าน ดอนสัมพันธ์	9	6
138	4701181001	บ้าน ดอนแคนใต้	10	6
139	4701200101	บ้าน ดอนเสาธง	1	7
140	4701200201	บ้าน ชะโนด	2	7
141	4701200301	บ้าน หนองกุง	3	7
142	4701200401	บ้าน น้อยจอมศรี	4	7
143	4701200501	บ้าน ฮางโฮง	5	7
144	4701200601	บ้าน นาดอกไม้	6	7
145	4701200701	บ้าน ดอนตาลโง๊ะ	7	7
146	4701200801	บ้าน ดอนกระเล็น	8	7
147	4701200901	บ้าน หนองศาลา	9	7
148	4701201001	บ้าน น้อยจอมศรีใหม่	10	7
149	4701201101	บ้าน หนองแหวนพัฒนา	11	7
150	4701210101	บ้าน หนองฮูดัง	1	8
151	4701210201	บ้าน โคกก่อง	2	8
152	4701210301	บ้าน หนองใส	3	8
153	4701210401	บ้าน ดงแต้	4	8
154	4701210501	บ้าน โคกสูง	5	8
155	4701210601	บ้าน บึงแดง	6	8
156	4701210701	บ้าน ยางอาด	7	8
157	4701120301	บ้าน นาขาม	3	1
158	4701120401	บ้าน นาคำ	4	1
159	4701120601	บ้าน เหล่า	6	1
160	4701120801	บ้าน ลาดกะเฌอ	8	1
161	4701120901	บ้าน ม่วง	9	1
162	4701121001	บ้าน นานกเค้า	10	1
163	4701510701	ชุมชน หลังเทศบาล	7	108
164	4701510801	ชุมชน นาอ้อย	8	108
165	4701510901	ชุมชน วัดศรีสระเกษ	9	108
166	4701511001	ชุมชน วัดโพธิ์ชัย	10	108
167	4701511101	ชุมชน วัดป่าสุทธาวาส 1	11	108
168	4701511201	ชุมชน หนองทรายขาว	12	108
169	4701511301	ชุมชน วัดสะพานคำ	13	108
170	4701511501	ชุมชน วัดศรีสุมังคล์	15	108
171	4701511601	ชุมชน บ้านธาตุ	16	108
172	4701511701	ชุมชน คำสะอาด 1	17	108
173	4701511801	ชุมชน วัดศรีชมพู	18	108
174	4701511901	ชุมชน ตลาดเทศบาล	19	108
175	4701512001	ชุมชน วัดเหนือ-ศรีโพนเมือง	20	108
176	4701512101	ชุมชน หนองมันปลา 1	21	108
177	4701512201	ชุมชน นาเวง	22	108
178	4701512301	ชุมชน หน้าค่าย	23	108
179	4701512401	ชุมชน กกส้มโฮง	24	108
180	4701512501	ชุมชน ห้วยโมงพัฒนา	25	108
181	4701512601	ชุมชน หนองสนม	26	108
182	4701512701	ชุมชน รุ่งพัฒนา 1	27	108
183	4701512801	ชุมชน มะขามป้อม	28	108
184	4701512901	ชุมชน ดงพัฒนา	29	108
185	4701513001	ชุมชน สกลเมืองทอง	30	108
186	4701513101	ชุมชน ธาตุดุม 1	31	108
187	4701513201	ชุมชน ธาตุดุม 2	32	108
188	4701513301	ชุมชน ธาตุดุม 3	33	108
189	4701513401	ชุมชน ธาตุดุม 4	34	108
190	4701513501	ชุมชน จังหวัดทหารบกสกลนคร	35	108
191	4701513601	ชุมชน กรมทหารราบที่ 3	36	108
192	4701513701	ชุมชน 301 พัฒนา	37	108
193	4701513801	ชุมชน คำสะอาด 2	38	108
194	4701513901	ชุมชน รุ่งพัฒนา 2	39	108
195	4701514001	ชุมชน ดอนงิ้วพัฒนา	40	108
196	4701514101	ชุมชน หนองมันปลา2	41	108
197	4701514201	ชุมชน ค่ายศรีสกุลวงศ์	42	108
198	4701514301	ชุมชน เอื้ออาทรสกลนคร	43	108
199	4701540101	ชุมชน สุขาสามัคคี	1	109
200	4701540201	ชุมชน เทศบาล	2	109
201	4701540301	ชุมชน ภูไท	3	109
202	4701540401	ชุมชน เจ้าปู่	4	109
203	4701540601	ชุมชน พิทักษ์ธรรม	6	109
204	4701540701	ชุมชน ศรีทัศน์พัฒนา	7	109
205	4701540801	ชุมชน ใจกลางสร้างธรรม	8	109
206	4701540901	ชุมชน สุขสำราญ	9	109
207	4701541001	ชุมชน หนองแวง	10	109
208	4701541101	ชุมชน ข้าวปุ้นเศรษฐกิจ	11	109
209	4701541201	ชุมชน อนามัยหลักเมือง	12	109
210	4701550101	ชุมชน เฟื่องฟู	1	9
211	4701550201	ชุมชน กลางเหนือ	2	9
212	4701550301	ชุมชน กลางใต้	3	9
213	4701550401	ชุมชน ท่าสะอาด	4	9
214	4701550501	ชุมชน ท่าเรือ	5	9
215	4701550601	ชุมชน สามัคคี	6	9
216	4701550701	ชุมชน ป่าหว้าน	7	9
217	4701550801	ชุมชน ไทยเดิม	8	9
218	4701550901	ชุมชน บ้านใหม่	9	9
219	4701551001	ชุมชน สมประสงค์	10	9
220	4701551101	ชุมชน ท่าแร่เหนือ	11	9
221	4701551201	ชุมชน สมานมิตร	12	9
222	4701551301	ชุมชน ท่าแร่ใต้	13	9
223	4701551401	ชุมชน สร้างแก้ว	14	9
224	4701551501	ชุมชน สหมิตรสัมพันธ์	15	9
225	4702010101	บ้าน กุสุมาลย์	1	10
226	4702010201	บ้าน อีกุด	2	10
227	4702010301	บ้าน กกส้มโฮง	3	10
228	4702010401	บ้าน หนองหอย	4	10
229	4702010501	บ้าน นิรมัย	5	10
230	4702010701	บ้าน โนนสะอาด	7	10
231	4702010801	บ้าน กุสุมาลย์	8	10
232	4702010901	บ้าน นาล้อม	9	10
233	4701510101	ชุมชน หนองแดง	1	108
234	4701510201	ชุมชน วัดป่าสุทธาวาส 2	2	108
235	4701510301	ชุมชน กลางธงชัย	3	108
236	4701510401	ชุมชน หนองหารหลวง	4	108
237	4701510501	ชุมชน วัดพระธาตุ	5	108
238	4701510601	ชุมชน แวงใหญ่	6	108
239	4702020401	บ้าน โคกสว่าง	4	11
240	4702020501	บ้าน ม่วง	5	11
241	4702020601	บ้าน ขาไก่	6	11
242	4702020701	บ้าน นาโพธิ์น้อย	7	11
243	4702020801	บ้าน เมืองเก่า	8	11
244	4702020901	บ้าน หนองผือน้อย	9	11
245	4702021001	บ้าน ม่วง	10	11
246	4702021101	บ้าน นาโพธิ์	11	11
247	4702021201	บ้าน โคกสว่าง	12	11
248	4702030101	บ้าน กุงศรี	1	12
249	4702030201	บ้าน นาเพียงเก่า	2	12
250	4702030401	บ้าน นาเพียงใหม่	4	12
251	4702030501	บ้าน ศรีคงคำ	5	12
252	4702030601	บ้าน ซ่งเต่า	6	12
253	4702030701	บ้าน หนองปลาตอง	7	12
254	4702030801	บ้าน หนองปลาตอง	8	12
255	4702030901	บ้าน กุงศรี	9	12
256	4702031001	บ้าน นาเพียงใหม่	10	12
258	4702031201	บ้าน โคกอ่างทอง	12	12
259	4702040101	บ้าน นาดี	1	13
260	4702040201	บ้าน โพนทอง	2	13
261	4702040301	บ้าน โพธิ์ไพศาล	3	13
262	4702040401	บ้าน กุดฮู	4	13
263	4702040501	บ้าน หนองเค็ม	5	13
264	4702040601	บ้าน โพนแพง	6	13
265	4702040701	บ้าน กุดสะกอย	7	13
266	4702040801	บ้าน ห้วยกอก	8	13
267	4702040901	บ้าน โพธิ์ไพศาล	9	13
268	4702041001	บ้าน โนนคำ	10	13
269	4702041101	บ้าน โพนม่วง	11	13
270	4702041201	บ้าน โคกหนองผือ	12	13
271	4702041301	บ้าน โคกกลาง	13	13
272	4702041501	บ้าน โพนแพง	15	13
273	4702041601	บ้าน กุดฮู	16	13
274	4702041701	บ้าน กุดสะกอย	17	13
275	4702050101	บ้าน อุ่มจาน	1	14
276	4702050201	บ้าน บ่อพังแคน	2	14
277	4702050301	บ้าน แก้งท่าลับ	3	14
278	4702050401	บ้าน โคกสะอาด	4	14
279	4702050501	บ้าน งิ้ว	5	14
280	4702050601	บ้าน แสนพัน	6	14
281	4702050701	บ้าน หนองบัวสร้าง	7	14
282	4702050801	บ้าน สนามบิน	8	14
283	4702050901	บ้าน คำกั้ง	9	14
284	4702051001	บ้าน คำสร้างถ่อ	10	14
285	4702051101	บ้าน แสนพัน	11	14
286	4702051201	บ้าน หนองบัวสร้าง	12	14
287	4702051301	บ้าน อุ่มจาน	13	14
288	4702051401	บ้าน แสนพัน	14	14
289	4702051501	บ้าน บ่อพังแคน	15	14
290	4702051601	บ้าน งิ้ว	16	14
291	4702051701	บ้าน แสนพัน	17	14
292	4702510101	ชุมชน คุ้มหลวง	1	15
293	4702510201	ชุมชน สระหลวงสามัคคี	2	15
294	4702510301	ชุมชน ราษฎร์พัฒนา	3	15
295	4702510401	ชุมชน ส่างธาตุสามัคคี	4	15
296	4702510601	ชุมชน ขามเตี้ยประชาธิปไตย	6	15
297	4702510701	ชุมชน บ้านน้อยสันติ	7	15
298	4702510801	ชุมชน พิศาลวิทย์	8	15
299	4702510901	ชุมชน อรัญอาสา	9	15
300	4702511001	ชุมชน โพนธาราม	10	15
301	4703010101	บ้าน กุดบาก	1	16
302	4703010201	บ้าน กุดบาก	2	16
303	4703010301	บ้าน หนองสองหาง	3	16
304	4703010401	บ้าน กุดแฮด	4	16
305	4703010501	บ้าน บัว	5	16
306	4703010601	บ้าน ทรายแก้ว	6	16
307	4703010701	บ้าน กุดแฮดสามัคคี	7	16
308	4703010801	บ้าน บัว	8	16
309	4703010901	บ้าน กุดแฮด	9	16
310	4703011001	บ้าน บัว	10	16
311	4703030101	บ้าน นาม่อง	1	17
312	4703030201	บ้าน หนองค้า	2	17
313	4703030301	บ้าน นาขาม	3	17
314	4703030401	บ้าน หนองสะไน	4	17
315	4703030501	บ้าน โพนงาม	5	17
316	4702011101	บ้าน โนนหอม	11	10
317	4702011201	บ้าน นิรมัย	12	10
318	4702011301	บ้าน อีกุด	13	10
319	4702020101	บ้าน นาโพธิ์	1	11
320	4702020201	บ้าน โคกม่วง	2	11
321	4702020301	บ้าน บอน	3	11
322	4703031401	บ้าน หนองสะไน	14	17
323	4703031501	บ้าน นาขาม	15	17
324	4703031601	บ้าน หนองค้า	16	17
325	4703031701	บ้าน โพนงาม	17	17
326	4703031801	บ้าน หนองสะไน	18	17
327	4703031901	บ้าน นาขาม	19	17
328	4703050101	บ้าน กุดไห	1	18
329	4703050201	บ้าน งิ้ว	2	18
330	4703050301	บ้าน กลาง	3	18
331	4703050401	บ้าน ค้อใหญ่	4	18
332	4703050501	บ้าน ค้อน้อย	5	18
333	4703050601	บ้าน กุดไห	6	18
334	4703050701	บ้าน ค้อใหญ่	7	18
335	4703050801	บ้าน กลาง	8	18
336	4703050901	บ้าน ค้อน้อย	9	18
337	4703051001	บ้าน กลาง	10	18
338	4703051101	บ้าน กุดไห	11	18
339	4703510101	ชุมชน รุ่งเรืองบูรพา	1	19
340	4703510201	ชุมชน วัดโพนเจริญสุข	2	19
341	4703510301	ชุมชน กุดบากไทยเจริญ	3	19
342	4703510401	ชุมชน ราษฎร์สามัคคี	4	19
343	4703510501	ชุมชน ห้าแยกพัฒนา	5	19
344	4703510601	ชุมชน รุ่งอรุณ	6	19
345	4703510701	ชุมชน ทุ่งรวงทอง	7	19
346	4704010101	บ้าน ม่วงไข่	1	20
347	4704010201	บ้าน พรรณา	2	20
348	4704010301	บ้าน วังปลาป้อม	3	20
349	4704010401	บ้าน นาหัวช้าง	4	20
350	4704010501	บ้าน บะทอง	5	20
351	4704010601	บ้าน โคกสุวรรณ	6	20
352	4704010701	บ้าน เม็ก	7	20
353	4704010801	บ้าน โคกชุมพร	8	20
354	4704010901	บ้าน หนองทุ่ม	9	20
355	4704011001	บ้าน น้อยโนนจำนงค์	10	20
356	4704011101	บ้าน หนองแวง	11	20
357	4704011201	บ้าน บะทองใหม่	12	20
358	4704011301	บ้าน หนองอ้อ	13	20
359	4704020101	บ้าน วังยาง	1	21
360	4704020201	บ้าน เปือย	2	21
361	4704020301	บ้าน ขมิ้น	3	21
362	4704020401	บ้าน หนองหวาย,	4	21
363	4704020501	บ้าน บึง	5	21
364	4704020601	บ้าน วังยางใน	6	21
365	4704020701	บ้าน วังยาง	7	21
366	4704020801	บ้าน วังยาง	8	21
367	4704020901	บ้าน บึง	9	21
368	4704021001	บ้าน วังยาง	10	21
369	4704021101	บ้าน วังยาง	11	21
370	4704021201	บ้าน วังยาง	12	21
371	4704021301	บ้าน หนองหวาย	13	21
372	4704030101	บ้าน พอกน้อย	1	22
373	4704030201	บ้าน สูงเนิน	2	22
374	4704030301	บ้าน ดอนต้นม่วง	3	22
375	4704030401	บ้าน บดมาด	4	22
376	4704030501	บ้าน สมสะอาด	5	22
377	4704030601	บ้าน คางฮุง	6	22
378	4704030701	บ้าน พอกใหญ่	7	22
379	4704030801	บ้าน พอกน้อยพัฒนา	8	22
380	4704030901	บ้าน เจริญศิลป์	9	22
381	4704031101	บ้าน บดมาด	11	22
382	4704031201	บ้าน สามแยกสูงเนิน	12	22
383	4704040101	บ้าน นาหัวบ่อ	1	23
384	4704040201	บ้าน หนองดินดำ	2	23
385	4704040301	บ้าน โนนเรือ	3	23
386	4704040401	บ้าน บัวห้วยทราย	4	23
387	4704040501	บ้าน ตอเรือ	5	23
388	4704040601	บ้าน หนองไผ่	6	23
389	4704040701	บ้าน นาดี	7	23
390	4704040801	บ้าน หนองเม็ก	8	23
391	4704040901	บ้าน นาสาวนาน	9	23
392	4704041001	บ้าน กลาง	10	23
393	4704041101	บ้าน หนองไผ่น้อย	11	23
394	4704041201	บ้าน ภูเพ็ก	12	23
395	4704041301	บ้าน โนนเรือ	13	23
396	4704041401	บ้าน นาดี	14	23
397	4704041501	บ้าน นาหัวบ่อ	15	23
398	4704041601	บ้าน นาดี	16	23
399	4704041701	บ้าน นาสาวนาน	17	23
400	4703030701	บ้าน ดงนิมิต	7	17
401	4703030801	บ้าน กุดน้ำใส	8	17
402	4703030901	บ้าน นาขาม	9	17
403	4703031001	บ้าน โนนทรายคำ	10	17
404	4703031101	บ้าน หนองสะไน	11	17
405	4703031301	บ้าน โพนงาม	13	17
406	4704050701	บ้าน กุดก้อม	7	24
407	4704050801	บ้าน หินแตก	8	24
408	4704050901	บ้าน โนนอุดม	9	24
409	4704051001	บ้าน ทิดไทย	10	24
410	4704051101	บ้าน คำข่าน้อย	11	24
411	4704051201	บ้าน โคกสะอาด	12	24
412	4704051301	บ้าน โคกพัฒนา	13	24
413	4704051401	บ้าน คำเจริญ	14	24
414	4704051501	บ้าน ไร่	15	24
415	4704051601	บ้าน ไฮ่น้อย	16	24
416	4704060101	บ้าน ช้างมิ่ง	1	25
417	4704060201	บ้าน หนองเดิ่น	2	25
418	4704060301	บ้าน ตาลเลียน	3	25
419	4704060401	บ้าน หนองโดก	4	25
420	4704060501	บ้าน อุ่มไผ่	5	25
421	4704060601	บ้าน ดอนม่วย	6	25
422	4704060701	บ้าน โนนคำ	7	25
423	4704060801	บ้าน โนนค้อ	8	25
424	4704061001	บ้าน หนองหวาย	10	25
425	4704061101	บ้าน โนนธาตุ	11	25
426	4704061201	บ้าน ช้างมิ่งพัฒนา	12	25
427	4704061301	บ้าน ศรีวงค์ทอง	13	25
428	4704061401	บ้าน นาคำ	14	25
429	4704061501	บ้าน ไผ่ทอง	15	25
430	4704061601	บ้าน ตาลเลียนใต้	16	25
431	4704061701	บ้าน ช้างมิ่งสามัคคี	17	25
432	4704061801	บ้าน หนองโคกสามัคคี	18	25
433	4704070101	บ้าน อูนดง	1	26
434	4704070201	บ้าน หนองผือ	2	26
435	4704070301	บ้าน ห้วยบุ่น	3	26
436	4704070401	บ้าน นาเลา	4	26
437	4704070501	บ้าน นาใน	5	26
438	4704070601	บ้าน ผักคำภู	6	26
439	4704070701	บ้าน นาทัน	7	26
440	4704070901	บ้าน ผักคำภูใหม่	9	26
441	4704071001	บ้าน หนองไชยวาลย์	10	26
442	4704071101	บ้าน ผักคำภู	11	26
443	4704080101	บ้าน สว่าง	1	27
444	4704080201	บ้าน ดอนกอย	2	27
445	4704080301	บ้าน บัวใหญ่	3	27
446	4704080401	บ้าน คำประมง	4	27
447	4704080501	บ้าน บัวน้อย	5	27
448	4704080601	บ้าน นาซอน	6	27
449	4704080701	บ้าน โนนทรายคำ	7	27
450	4704080801	บ้าน โนนทรายทอง	8	27
451	4704080901	บ้าน บัวใหม่พัฒนา	9	27
452	4704081001	บ้าน สว่างพัฒนา	10	27
453	4704081101	บ้าน บัวทอง	11	27
454	4704081201	บ้าน โนนสำราญ	12	27
455	4704081301	บ้าน บัวหลวง	13	27
456	4704090101	บ้าน ท่าสองคอน	1	28
457	4704090201	บ้าน บะหัวเมย	2	28
458	4704090301	บ้าน สร้างหิน	3	28
459	4704090401	บ้าน นาตากาง	4	28
460	4704090501	บ้าน บะฮี	5	28
461	4704090601	บ้าน ผาอินทร์	6	28
462	4704090701	บ้าน หลักเจ็ด	7	28
463	4704090801	บ้าน บะฮีเหนือ	8	28
464	4704091001	บ้าน บะฮี	10	28
465	4704100101	บ้าน เชิงชม	1	29
466	4704100201	บ้าน ถ่อน	2	29
467	4704100301	บ้าน กุดน้ำขุ่น	3	29
468	4704100401	บ้าน หนองครอง	4	29
469	4704100501	บ้าน สายร่องข่า	5	29
470	4704100601	บ้าน โนนพอก	6	29
471	4704100701	บ้าน นาขาม	7	29
472	4704100801	บ้าน ถ่อนพัฒนา	8	29
473	4704100901	บ้าน เชิงชุมพัฒนา	9	29
474	4704101001	บ้าน ถ่อน	10	29
475	4704520101	ชุมชน ตลาดเช้า	1	110
476	4704520201	ชุมชน มิตรไมตรี	2	110
477	4704520301	ชุมชน น้ำอูนรุ่งเรือง	3	110
478	4704520401	ชุมชน ตลาดเย็น	4	110
479	4704520501	ชุมชน วัดอุฒาจารย์	5	110
480	4704520601	ชุมชน เจริญสุข	6	110
481	4704520701	ชุมชน ราษฎร์อุทิศ	7	110
482	4704520801	ชุมชน หลักเมือง	8	110
483	4704050101	บ้าน ไร่	1	24
484	4704050201	บ้าน ไฮ่	2	24
485	4704050301	บ้าน คำแหว	3	24
486	4704050401	บ้าน คำข่า	4	24
487	4704050501	บ้าน โคก	5	24
488	4704050601	บ้าน เสาขวัญ	6	24
489	4705010801	บ้าน โพธิ์ชัย	8	30
490	4705010901	บ้าน ศรีจำปาชนบท	9	30
491	4705011101	บ้าน ดอนตาล	11	30
492	4705011201	บ้าน คำน้ำเย็น	12	30
493	4705011301	บ้าน นาเหมืองน้อย	13	30
494	4705020101	บ้าน ม่วงไข่	1	31
495	4705020201	บ้าน ดง	2	31
496	4705020301	บ้าน ม่วงคำ	3	31
497	4705020401	บ้าน ผ้าขาว	4	31
498	4705020501	บ้าน โพนแพง	5	31
499	4705020601	บ้าน นาแยง	6	31
500	4705020701	บ้าน ดอนหวาย	7	31
501	4705020801	บ้าน อ่าง	8	31
502	4705020901	บ้าน คำเจริญ	9	31
503	4705021001	บ้าน ผ้าขาวใหม่	10	31
504	4705021101	บ้าน ม่วงไข่	11	31
505	4705030101	บ้าน แร่	1	32
506	4705030201	บ้าน สมสะอาด	2	32
507	4705030301	บ้าน หนองไฮใหญ่	3	32
508	4705030401	บ้าน หนองบัว	4	32
509	4705030501	บ้าน บะแต้	5	32
510	4705030601	บ้าน โคกสะอาด	6	32
511	4705030701	บ้าน หนองไฮน้อย	7	32
512	4705030801	บ้าน หนองแคน	8	32
513	4705030901	บ้าน นาเชือก	9	32
514	4705031001	บ้าน ด่านพัฒนา	10	32
515	4705031101	บ้าน หนองบัวหลวง	11	32
516	4705031201	บ้าน สมสะอาด	12	32
517	4705031301	บ้าน เจริญสุข	13	32
518	4705031401	บ้าน แร่	14	32
519	4705040101	บ้าน ไฮหย่อง	1	33
520	4705040301	บ้าน หนองโจด	3	33
521	4705040401	บ้าน สงเปลือย	4	33
522	4705040501	บ้าน หนองเป็น	5	33
523	4705040601	บ้าน อุ้มเหม้า	6	33
524	4705040701	บ้าน ฝั่งแดงใหญ่	7	33
525	4705040801	บ้าน ฝั่งแดงน้อย	8	33
526	4705040901	บ้าน ท่าลาด	9	33
527	4705041001	บ้าน หนองนกกด	10	33
528	4705041101	บ้าน ดงสวรรค์	11	33
529	4705041201	บ้าน สุขเกษม	12	33
530	4705041301	บ้าน ภูเงิน	13	33
531	4705041401	บ้าน โพธิ้ชัย	14	33
532	4705041501	บ้าน อุ่มเหม้า	15	33
533	4705041601	บ้าน เชียงแสน	16	33
534	4705041701	บ้าน ฝั่งแดงกลาง	17	33
535	4705041801	บ้าน ไฮหย่อง	18	33
536	4705050101	บ้าน ต้นผึ้ง	1	34
537	4705050201	บ้าน นาถ่อน	2	34
538	4705050301	บ้าน โพนสวาง	3	34
539	4705050401	บ้าน โนนขมิ้น	4	34
540	4705050601	บ้าน ดอนดู่	6	34
541	4705050701	บ้าน นาล้อม	7	34
542	4705050801	บ้าน โคกสามัคคี	8	34
543	4705050901	บ้าน โนนสะอาด	9	34
544	4705051001	บ้าน โพธิ์ทอง	10	34
545	4705051101	บ้าน กลางเจริญ	11	34
546	4705051201	บ้าน ต้นผึ้งใหม่พัฒนา	12	34
547	4705051301	บ้าน นาสำราญ	13	34
548	4705510101	ชุมชน บ้านใหม่	1	35
549	4705510201	ชุมชน หนองสระพัง	2	35
550	4705510301	ชุมชน โพธิ์แหงน	3	35
551	4705510401	ชุมชน เจ้าปู่ทองแดง	4	35
552	4705510501	ชุมชน ชาวตลาด	5	35
553	4705510601	ชุมชน โพธิ์ชัย	6	35
554	4705510701	ชุมชน ลอนดอน	7	35
555	4705510801	ชุมชน นาเหมือง	8	35
556	4705510901	ชุมชน บ้านทุ่ง	9	35
557	4705511001	ชุมชน ศรีจำปา 1	10	35
558	4705511101	ชุมชน ศรีจำปา 2	11	35
559	4706010101	บ้าน วาริชภูมิ	1	36
560	4706010201	บ้าน วาริชภูมิ	2	36
561	4706010301	บ้าน ธาตุ	3	36
562	4706010401	บ้าน ห้วยบาง	4	36
563	4706010501	บ้าน กุดตะกาบ	5	36
564	4706010601	บ้าน เหล่า	6	36
565	4706010701	บ้าน กุดพร้าว	7	36
566	4705010301	บ้าน นาเหมืองน้อย	3	30
567	4705010401	บ้าน โนนสูง	4	30
568	4705010501	บ้าน ดอนตาล	5	30
569	4705010601	บ้าน สร้างขุ่ย	6	30
570	4705010701	บ้าน หนองหญ้าปล้อง	7	30
571	4706011601	บ้าน น้อยจอมศรี	16	36
572	4706011701	บ้าน กุดตะกาบทุ่ง	17	36
573	4706011801	บ้าน ตาดโพนไผ่	18	36
574	4706011901	บ้าน หนองแวงคำ	19	36
575	4706012001	บ้าน ธาตุพัฒนา	20	36
576	4706020101	บ้าน พังฮอ	1	37
577	4706020201	บ้าน งิ้ว	2	37
578	4706020301	บ้าน ดอนยานาง	3	37
579	4706020401	บ้าน ปลาโหล	4	37
580	4706020501	บ้าน ไฮ่	5	37
581	4706020601	บ้าน นาบ่อ	6	37
582	4706020701	บ้าน ผักตบ	7	37
583	4706020801	บ้าน โคกศาลา	8	37
584	4706020901	บ้าน ดงเชียงเครือ	9	37
585	4706021001	บ้าน ปลาโหลน้อย	10	37
586	4706021101	บ้าน ดงคำโพธิ์	11	37
587	4706021201	บ้าน หนองท่ม	12	37
588	4706021301	บ้าน พรสวรรค์	13	37
589	4706021401	บ้าน โนนอุดม	14	37
590	4706021601	บ้าน ผักตบ	16	37
591	4706030101	บ้าน หนองลาด	1	38
592	4706030201	บ้าน ค้อ	2	38
593	4706030301	บ้าน ดอนยาวใหญ่	3	38
594	4706030401	บ้าน ขาว	4	38
595	4706030501	บ้าน จำปา	5	38
596	4706030601	บ้าน ดอนยาวน้อย	6	38
597	4706030701	บ้าน หนองแวงน้อย	7	38
598	4706030801	บ้าน หนองบาก	8	38
599	4706030901	บ้าน หนองลาด	9	38
600	4706031001	บ้าน จำปาทอง	10	38
601	4706031101	บ้าน จำปา	11	38
602	4706040101	บ้าน คำบ่อ	1	39
603	4706040201	บ้าน โคกโพนยาง	2	39
604	4706040301	บ้าน ตาดภูวง	3	39
605	4706040401	บ้าน หนองกุง	4	39
606	4706040501	บ้าน ม่วงคัน	5	39
607	4706040601	บ้าน คำบิด	6	39
608	4706040701	บ้าน หนองแปน	7	39
609	4706040801	บ้าน ทุ่งเชือก	8	39
610	4706040901	บ้าน ป่าม่วง	9	39
611	4706041001	บ้าน ภูวงน้อย	10	39
612	4706041101	บ้าน คำบ่อใต้	11	39
613	4706041201	บ้าน หนองกุงน้อย	12	39
614	4706041301	บ้าน คำปู่ตา	13	39
615	4706041401	บ้าน สนามชัย	14	39
616	4706041501	บ้าน น้อยขุนไกร	15	39
617	4706041701	บ้าน หนองกุงกลาง	17	39
618	4706041801	บ้าน โนนนาคำ	18	39
619	4706050101	บ้าน ค้อเขียว	1	40
620	4706050201	บ้าน ดอนส้มโฮง	2	40
621	4706050301	บ้าน ดงบัง	3	40
622	4706050401	บ้าน ป่าโจด	4	40
623	4706050501	บ้าน โคกตาดทอง	5	40
624	4706050601	บ้าน ดอนส้มโฮง	6	40
625	4706520101	ชุมชน ศูนย์ราชการ	1	41
626	4706520201	ชุมชน วัดเหนือ	2	41
627	4706520301	ชุมชน ป่าแก	3	41
628	4706520401	บ้าน ใต้	4	41
629	4706520501	ชุมชน กลาง	5	41
630	4706520601	ชุมชน วัดป่า	6	41
631	4706520701	ชุมชน น้อยจอมศรี	7	41
632	4707010101	บ้าน ห้วยเหล็กไฟ	1	42
633	4707010201	บ้าน หนองแคน	2	42
634	4707010301	บ้าน นิคมพัฒนา	3	42
635	4707010401	บ้าน ชัยมงคล	4	42
636	4707010501	บ้าน หนองเบญจ	5	42
637	4707010601	บ้าน หนองหลวง	6	42
638	4707010701	บ้าน ดงสว่าง	7	42
639	4707010801	บ้าน สูงเนิน	8	42
640	4707010901	บ้าน นาคำ	9	42
641	4707011001	บ้าน ไทยเจริญ	10	42
642	4707020201	บ้าน โคกมะนาว	2	43
643	4707020301	บ้าน ทันสมัย	3	43
644	4707020401	บ้าน ทรายคำ	4	43
645	4707020501	บ้าน หนองปลิง	5	43
646	4707020601	บ้าน โนนสมบูรณ์	6	43
647	4707020701	บ้าน ศรีเมือง	7	43
648	4706010901	บ้าน หนองแวง	9	36
649	4706011001	บ้าน โพนไผ่	10	36
650	4706011101	บ้าน ภูแฉะ	11	36
651	4706011201	บ้าน โพนทอง	12	36
652	4706011401	บ้าน ห้วยบาง	14	36
653	4706011501	บ้าน ดงน้อย	15	36
654	4707040401	บ้าน เวฬุวัน	4	45
655	4707040501	บ้าน สุวรรณคาม	5	45
656	4707040601	บ้าน โนนสุวรรณ	6	45
657	4707040701	บ้าน ดงภูทอง	7	45
658	4708010101	บ้าน วานรนิวาส	1	46
659	4708010201	บ้าน สร้างเม็ก	2	46
660	4708010301	บ้าน หลักเมือง	3	46
661	4708010401	บ้าน วานรนิวาส	4	46
662	4708010501	บ้าน ป่าติ้ว	5	46
663	4708010601	บ้าน หินเหิบ	6	46
664	4708010701	บ้าน ปลาหลาย	7	46
665	4708010801	บ้าน ดอนสวรรค์	8	46
666	4708010901	บ้าน โพธิ์ชัย	9	46
667	4708011001	บ้าน นาง่ามเล้า	10	46
668	4708011101	บ้าน วังบงน้อย	11	46
669	4708011201	บ้าน วังบง	12	46
670	4708011301	บ้าน แหลมทอง	13	46
671	4708011401	บ้าน ห้วยโทง	14	46
672	4708011501	บ้าน สุวรรณคีรี	15	46
673	4708011601	บ้าน แหลมทองพัฒนา	16	46
674	4708011701	บ้าน หินกอง	17	46
675	4708020101	บ้าน ยางคำ	1	47
676	4708020201	บ้าน เดื่อศรีคันไชย	2	47
677	4708020301	บ้าน โพธิ์ตาก	3	47
678	4708020401	บ้าน โนนแพง	4	47
679	4708020501	บ้าน ขุนภูมิ	5	47
680	4708020601	บ้าน ท่าแร่	6	47
681	4708020701	บ้าน โคกก่อง	7	47
682	4708020801	บ้าน โคกสำราญ	8	47
683	4708020901	บ้าน โคกไพศาล	9	47
684	4708021101	บ้าน เนินโพธิ์ทอง	11	47
685	4708021201	บ้าน ขุนเจริญ	12	47
686	4708021301	บ้าน คำหมูน	13	47
687	4708021401	บ้าน สระพังทอง	14	47
688	4708021501	บ้าน ท่าเดื่อ	15	47
689	4708021601	บ้าน คำเจริญ	16	47
690	4708021701	บ้าน ขุนภูมิ	17	47
691	4708030101	บ้าน ขัวก่าย	1	48
692	4708030201	บ้าน โคกผักหวาน	2	48
693	4708030301	บ้าน โนนสว่าง	3	48
694	4708030401	บ้าน ขาม	4	48
695	4708030501	บ้าน วังเวิน	5	48
696	4708030601	บ้าน โนนงิ้ว	6	48
697	4708030701	บ้าน หนองนาแซง	7	48
698	4708030801	บ้าน โคกถาวร	8	48
699	4708030901	บ้าน ส้งเปลือย	9	48
700	4708031001	บ้าน ขัวก่ายสอง	10	48
701	4708031101	บ้าน หนองแวง	11	48
702	4708031301	บ้าน ส้งเปลือยสาม	13	48
703	4708040101	บ้าน บะนกทา	1	49
704	4708040201	บ้าน ตาดโตน	2	49
705	4708040301	บ้าน น้ำบุ้น	3	49
706	4708040401	บ้าน บะบ่าคา	4	49
707	4708040501	บ้าน หนองสนม	5	49
708	4708040601	บ้าน โพนแพง	6	49
709	4708040701	บ้าน นาจาร	7	49
710	4708040801	บ้าน โนนชนะสังคม	8	49
711	4708040901	บ้าน ทุ่งโพธิ์	9	49
712	4708041001	บ้าน โนนสะอาด	10	49
713	4708041101	บ้าน ก่อ	11	49
714	4708041201	บ้าน เชียงเพ็ง	12	49
715	4708041301	บ้าน นาคอย	13	49
716	4708041401	บ้าน นาสวรรค์	14	49
717	4708041501	บ้าน ก่อใต้	15	49
718	4708041601	บ้าน โนนสวรรค์	16	49
719	4708041701	บ้าน ทุ่งโพธิ์	17	49
720	4708041801	บ้าน ใหม่พัฒนา	18	49
721	4708041901	บ้าน โพนแพง	19	49
723	4708042101	บ้าน ตาดโตนใหม่พัฒนา	21	49
724	4708050101	บ้าน คูสะคาม	1	50
725	4708050201	บ้าน หนองปลาหมัด	2	50
726	4708050301	บ้าน หาดทรายมูล	3	50
727	4708050401	บ้าน คำเจริญ	4	50
728	4708050501	บ้าน โคกแสง	5	50
729	4707030101	บ้าน อูนโคก	1	44
730	4707030201	บ้าน โคกสมบูรณ์	2	44
731	4707030301	บ้าน หนองบัวบาน	3	44
732	4707030401	บ้าน โคกสูง	4	44
733	4707040101	บ้าน หนองปลิงน้อย	1	45
734	4707040201	บ้าน โนนอ่างทอง	2	45
735	4708060601	บ้าน โนนแต้	6	51
736	4708060701	บ้าน ท่าศรีไคล	7	51
737	4708060801	บ้าน นาอวนน้อย	8	51
738	4708060901	บ้าน หนองฮาง	9	51
739	4708061001	บ้าน วังหว้า	10	51
740	4708061101	บ้าน โคกสว่าง	11	51
741	4708061201	บ้าน โคกกลาง	12	51
742	4708061301	บ้าน ห้วยไร่	13	51
743	4708061501	บ้าน หนองฮางน้อย	15	51
744	4708061601	บ้าน ท่าศรีใคลใหม่	16	51
745	4708061701	บ้าน นาสมบูรณ์	17	51
746	4708061801	บ้าน วังน้ำเย็น	18	51
747	4708061901	บ้าน วังใหม่	19	51
748	4708062001	บ้าน หนองนาแซง	20	51
749	4708062101	บ้าน โคกกลาง	21	51
750	4708062201	บ้าน นาอวนใหญ่	22	51
751	4708070101	บ้าน ห้วยหิน	1	52
752	4708070201	บ้าน ห้วยหินลาด	2	52
753	4708070301	บ้าน ห้วยแสง	3	52
754	4708070401	บ้าน ห้วยหินสอง	4	52
755	4708070501	บ้าน คำเจริญ	5	52
756	4708070601	บ้าน ห้วยหิน	6	52
757	4708080101	บ้าน ศรีวิชัย	1	53
758	4708080201	บ้าน โนนอุดม	2	53
759	4708080301	บ้าน แก้ง	3	53
760	4708080401	บ้าน หัวนา	4	53
761	4708080501	บ้าน ขัวสูง	5	53
762	4708080601	บ้าน ดอนแดง	6	53
763	4708080701	บ้าน โคกสะอาด	7	53
764	4708080801	บ้าน ห้วยแสง	8	53
765	4708080901	บ้าน โนนสวาท	9	53
766	4708081001	บ้าน ดอนแดงน้อย	10	53
767	4708081201	บ้าน นาเกษตร	12	53
768	4708081301	บ้าน ขัวสูงสวรรค์	13	53
769	4708081401	บ้าน ชัยเจริญ	14	53
770	4708081501	บ้าน แก้ง	15	53
771	4708081601	บ้าน โนนอุดม	16	53
772	4708090101	บ้าน นาซอ	1	54
773	4708090201	บ้าน กุดเรือใหญ่	2	54
774	4708090301	บ้าน กุดเรือน้อย	3	54
775	4708090401	บ้าน ดอนดู่	4	54
776	4708090501	บ้าน หนองนาหาร	5	54
777	4708090601	บ้าน ดอนย่านาง	6	54
778	4708090701	บ้าน สมสนุก	7	54
779	4708090801	บ้าน หนองแวงน้อย	8	54
780	4708090901	บ้าน หนองแสงคำ	9	54
781	4708091001	บ้าน นาซอ	10	54
782	4708091101	บ้าน หนองแสงคำ	11	54
783	4708100101	บ้าน ดอกนอ	1	55
784	4708100201	บ้าน อินทร์แปลง	2	55
785	4708100301	บ้าน หัวนา	3	55
786	4708100401	บ้าน โคกก่อง	4	55
787	4708100501	บ้าน นายม	5	55
788	4708100601	บ้าน วังโพน	6	55
789	4708100701	บ้าน โนนสำราญ	7	55
790	4708100801	บ้าน แสงเจริญ	8	55
791	4708100901	บ้าน โพธิ์ทอง	9	55
792	4708110101	บ้าน นาคำ	1	56
793	4708110201	บ้าน หนองขุ่น	2	56
794	4708110301	บ้าน กุดจิก	3	56
795	4708110401	บ้าน ดอนมุย	4	56
796	4708110601	บ้าน หนองม่วง	6	56
797	4708110701	บ้าน เหล่าสิมมา	7	56
798	4708110801	บ้าน หนองม่วงพัฒนา	8	56
799	4708110901	บ้าน กุดจิก	9	56
800	4708120101	บ้าน คอนสวรรค์	1	57
801	4708120201	บ้าน คอนสาย	2	57
802	4708120301	บ้าน คอนศรี	3	57
803	4708120401	บ้าน บะสะแบง	4	57
804	4708120501	บ้าน นาโพธิ์	5	57
805	4708120601	บ้าน หนองสะโน	6	57
806	4708120701	บ้าน โพธิ์ทอง	7	57
807	4708120801	บ้าน หนองมะเกลือ	8	57
808	4708120901	บ้าน โพธิ์เงิน	9	57
809	4708130101	บ้าน กุดเรือคำ	1	111
810	4708130201	บ้าน พัฒนา	2	111
811	4708130301	บ้าน สันติสุข	3	111
812	4708050801	บ้าน แสงอรุณ	8	50
813	4708060101	บ้าน ธาตุ	1	51
814	4708060201	บ้าน ตาลเดี่ยว	2	51
815	4708060301	บ้าน หนองตากวย	3	51
816	4708060401	บ้าน ท่าเยี่ยม	4	51
817	4708060501	บ้าน โนนคอม	5	51
818	4708140201	บ้าน นาบัว	2	58
819	4708140301	บ้าน ดอนกลอย	3	58
820	4708140401	บ้าน โพนสว่าง	4	58
821	4708140601	บ้าน วังเยี่ยม	6	58
822	4708140701	บ้าน บะทอง	7	58
823	4708140801	บ้าน โนนทับช้าง	8	58
824	4708140901	บ้าน ศรีสว่าง	9	58
825	4708141001	บ้าน รุ่งพนาไพร	10	58
826	4708141101	บ้าน นาบัวพัฒนา	11	58
827	4708141201	บ้าน โนนเจริญศิลป์	12	58
828	4708141301	บ้าน โนนจำปาหอม	13	58
829	4708141401	บ้าน โนนสามเคียร	14	58
830	4708141501	บ้าน หนองแวงใต้	15	58
831	4708520101	ชุมชน วัดไตรภูมิ	1	59
832	4708520201	ชุมชน คลองเตย	2	59
833	4708520301	ชุมชน สะพานทอง	3	59
834	4708520401	ชุมชน สร้างเม็ก	4	59
835	4708520501	ชุมชน หลักเมือง	5	59
836	4708520601	ชุมชน บขส.	6	59
837	4708520701	ชุมชน ตลาดสด	7	59
838	4708520801	ชุมชน วัดเสบุญเรือง	8	59
839	4708520901	ชุมชน สนามม้า	9	59
840	4708521001	ชุมชน สนามบิน	10	59
841	4708521201	ชุมชน ป่าติ้วพัฒนา	12	59
842	4708521301	ชุมชน แหลมทอง	13	59
843	4708521401	ชุมชน แหลมทองพัฒนา	14	59
844	4709010101	บ้าน คำตากล้า	1	60
845	4709010201	บ้าน โคกอุดม	2	60
846	4709010301	บ้าน หนองบก	3	60
847	4709010401	บ้าน หนองพอกน้อย	4	60
848	4709010501	บ้าน ดงน้ำเย็น	5	60
849	4709010601	บ้าน ทุ่งดู่	6	60
850	4709010701	บ้าน หนองเหมียดเมี่ยง	7	60
851	4709010801	บ้าน วังเวิน	8	60
852	4709010901	บ้าน สร้างคำ	9	60
853	4709011001	บ้าน ห้วยดินดำ	10	60
854	4709011101	บ้าน บ่อคำ	11	60
855	4709011201	บ้าน ศรีดอกแก้ว	12	60
856	4709011301	บ้าน ผาศักดิ์	13	60
857	4709011401	บ้าน แสนสุข	14	60
858	4709011501	บ้าน นาคำ	15	60
859	4709011601	บ้าน ฉางบัวพา	16	60
860	4709020101	บ้าน หนองบัวสิม	1	61
861	4709020201	บ้าน โคกทรายชาว	2	61
862	4709020301	บ้าน นาถ่อน	3	61
863	4709020401	บ้าน ท่างาม	4	61
864	4709020501	บ้าน ปากโนต	5	61
865	4709020601	บ้าน เพีย	6	61
866	4709020701	บ้าน โพนก่อ	7	61
867	4709020801	บ้าน ดอนติ้ว	8	61
868	4709021001	บ้าน โพธิ์ชัย	10	61
869	4709021101	บ้าน บึงบูรพา	11	61
870	4709021201	บ้าน หนองบัวใต้	12	61
871	4709021301	บ้าน หัวนาคำ	13	61
872	4709021401	บ้าน เพียใต้	14	61
873	4709021501	บ้าน ท่าสาวเอ้	15	61
874	4709021601	บ้าน นาล้อม	16	61
875	4709030101	บ้าน นาแต้	1	62
876	4709030201	บ้าน ดอนคำ	2	62
877	4709030301	บ้าน หนองพอกใหญ่	3	62
878	4709030401	บ้าน ไทยสมบูรณ์	4	62
879	4709030501	บ้าน หนองแสง	5	62
880	4709030601	บ้าน วนาสวรรค์	6	62
881	4709030701	บ้าน สันติสุข	7	62
882	4709030801	บ้าน โพนทอง	8	62
883	4709030901	บ้าน ดงอีบ่าง	9	62
884	4709031001	บ้าน ไทยเจริญ	10	62
885	4709031101	บ้าน สระแก้ว	11	62
886	4709031201	บ้าน หนองเม็ก	12	62
887	4709040101	บ้าน แพด	1	63
888	4709040201	บ้าน ตาด	2	63
889	4709040301	บ้าน ดอนกลาง	3	63
890	4709040401	บ้าน ดงอีด่อย	4	63
891	4709040601	บ้าน ฝาง	6	63
892	4709040701	บ้าน กุดจาน	7	63
893	4709040801	บ้าน โนนสะอาด	8	63
894	4708130501	บ้าน จำปาดง	5	111
895	4708130601	บ้าน จำปาดงเหนือ	6	111
896	4708130701	บ้าน ห้วยน้ำเที่ยง	7	111
897	4708130801	บ้าน ดงป่าแดง	8	111
898	4708130901	บ้าน ฮ่องไร่	9	111
899	4708140101	บ้าน หนองแวง	1	58
900	4709041701	บ้าน ตาดเหนือ	17	63
901	4709510101	ชุมชน คำตากล้า	1	64
902	4709510201	ชุมชน โคกอุดม	2	64
903	4709510301	ชุมชน ทานตะวัน	3	64
904	4709510401	ชุมชน หนองบก	4	64
905	4709510501	ชุมชน หนองพอกน้อย	5	64
906	4709510601	ชุมชน ดงน้ำเย็น	6	64
907	4709510701	ชุมชน ทุ่งดู่	7	64
908	4709510801	ชุมชน สร้างคำ	8	64
909	4709510901	ชุมชน บ่อคำ	9	64
910	4709511001	ชุมชน ศรีดอกแก้ว	10	64
911	4709511101	ชุมชน นาคำ	11	64
912	4710010101	บ้าน ม่วง	1	65
913	4710010201	บ้าน โพนไค	2	65
914	4710010301	บ้าน โพธิ์ศิลา	3	65
915	4710010401	บ้าน โพนสมุทรชัย	4	65
916	4710010501	บ้าน จาร	5	65
917	4710010601	บ้าน ดงยาง	6	65
918	4710010801	บ้าน นาดอกไม้	8	65
919	4710010901	บ้าน กำแพงเมือง	9	65
920	4710011001	บ้าน อ่างห้วยไร่	10	65
921	4710011101	บ้าน จาร	11	65
922	4710020101	บ้าน มาย	1	66
923	4710020201	บ้าน นาจาน	2	66
924	4710020301	บ้าน โพธิ์ทอง	3	66
925	4710020401	บ้าน กล้วยน้อย	4	66
926	4710020501	บ้าน ดู่	5	66
927	4710020601	บ้าน ด่านไชโย	6	66
928	4710020701	บ้าน สมานสามัคคี	7	66
929	4710020801	บ้าน หนองบ่อ	8	66
930	4710020901	บ้าน โนนสว่าง	9	66
931	4710021001	บ้าน มาย	10	66
932	4710030101	บ้าน ขี้เหล็ก	1	67
933	4710030201	บ้าน หนองลาด	2	67
934	4710030301	บ้าน นาข่า	3	67
935	4710030401	บ้าน หนองท่ม	4	67
936	4710030501	บ้าน ดงห้วยเปลือย	5	67
937	4710030601	บ้าน ซ่อมดู่	6	67
938	4710030701	บ้าน ดงห้วยเปลือย	7	67
939	4710030801	บ้าน ท่ากระดัน	8	67
940	4710030901	บ้าน โนนสวรรค์	9	67
941	4710031001	บ้าน โนนแสงทอง	10	67
942	4710040101	บ้าน โนนไทย	1	68
943	4710040201	บ้าน หนองแอก	2	68
944	4710040301	บ้าน น้ำจั้น	3	68
945	4710040401	บ้าน ดอนสวรรค์	4	68
946	4710040501	บ้าน ดอนแดง	5	68
947	4710040601	บ้าน ดงเหนือ	6	68
948	4710040701	บ้าน คำอ้อ	7	68
949	4710040801	บ้าน คำยาง	8	68
950	4710040901	บ้าน คำปลาฝา	9	68
951	4710041001	บ้าน ท่าช้าง	10	68
952	4710041101	บ้าน นาทวี	11	68
953	4710041201	บ้าน เจริญไพศาล	12	68
954	4710050101	บ้าน โคกสง่า	1	69
955	4710050201	บ้าน ดงหม้อทอง	2	69
956	4710050301	บ้าน วังน้ำขาว	3	69
957	4710050401	บ้าน นาสมบูรณ์	4	69
958	4710050501	บ้าน เหล่าสมบูรณ์	5	69
959	4710050601	บ้าน ดงหม้อทอง	6	69
960	4710050701	บ้าน นาเจริญ	7	69
961	4710050801	บ้าน ดงหม้อทอง	8	69
962	4710050901	บ้าน ดงหม้อทอง	9	69
963	4710051001	บ้าน เหล่า​สมบูรณ์	10	69
964	4710060101	บ้าน ห้วยทราย	1	70
965	4710060201	บ้าน ห้วยหลัว	2	70
966	4710060301	บ้าน เหล่าผักใส่	3	70
967	4710060401	บ้าน พนาสวรรค์	4	70
968	4710060501	บ้าน เทพพิทักษ์	5	70
969	4710060701	บ้าน สามขา	7	70
970	4710060801	บ้าน เหล่าเจริญ	8	70
971	4710060901	บ้าน ไชยยานนท์	9	70
972	4710070101	บ้าน โนนสะอาด	1	71
973	4710070201	บ้าน นาเหมือด	2	71
974	4710070301	บ้าน นาเต่า	3	71
975	4710070401	บ้าน โนนสวรรค์	4	71
976	4709041101	บ้าน วังชมพู	11	63
977	4709041201	บ้าน ประชาสามัคคี	12	63
978	4709041301	บ้าน พรสวรรค์	13	63
979	4709041401	บ้าน นานิยม	14	63
980	4709041501	บ้าน ดงบังใต้	15	63
981	4709041601	บ้าน โนนคะนึง	16	63
982	4710080201	บ้าน นาดูน	2	72
983	4710080301	บ้าน โพธิ์ชัย	3	72
984	4710080401	บ้าน คำลอดพื้น	4	72
985	4710080501	บ้าน บ่อแดง	5	72
986	4710080601	บ้าน โนนแสบง	6	72
987	4710080701	บ้าน หนองกรุงศรี	7	72
988	4710080901	บ้าน นาดี	9	72
989	4710081001	บ้าน คำสมบูรณ์	10	72
990	4710081101	บ้าน โพธิ์ชัย 2	11	72
991	4710090101	บ้าน บ่อแก้ว	1	73
992	4710090201	บ้าน ดงมะไฟ	2	73
993	4710090301	บ้าน ลึมบอง	3	73
994	4710090401	บ้าน สร้างแก้ว	4	73
995	4710090501	บ้าน หว้าน	5	73
996	4710090601	บ้าน หนองลุมพุก	6	73
997	4710090701	บ้าน คำภูทอง	7	73
998	4710090801	บ้าน สรศรี	8	73
999	4710090901	บ้าน ท่างาม	9	73
1000	4710091001	บ้าน อ่างคำค้อ	10	73
1001	4710091101	บ้าน หว้าน	11	73
1002	4710091201	บ้าน หนองแคน	12	73
1003	4710091301	บ้าน สรศรี	13	73
1004	4710091401	บ้าน บ่อแก้ว	14	73
1005	4710510101	ชุมชน ม่วง	1	112
1006	4710510201	ชุมชน โพนไค	2	112
1007	4710510301	ชุมชน โพธิ์ศิลา	3	112
1008	4710510401	ชุมชน โพนสมุทรชัย	4	112
1009	4710510501	ชุมชน กำแพงเมือง	5	112
1010	4711010101	บ้าน อากาศ	1	74
1011	4711010501	บ้าน ดอนแดง	5	74
1012	4711010601	บ้าน นายอ	6	74
1013	4711010701	บ้าน เม่นใหญ่	7	74
1014	4711010801	บ้าน นาเมืองใหญ่	8	74
1015	4711011001	บ้าน อากาศ	10	74
1016	4711011101	บ้าน หนองตาไก้	11	74
1017	4711011301	บ้าน นายอใต้	13	74
1018	4711011701	บ้าน อากาศ	17	74
1019	4711011801	บ้าน อากาศ	18	74
1020	4711011901	บ้าน โพธิ์ไทรทอง	19	74
1021	4711020101	บ้าน แพงน้อย	1	75
1022	4711020201	บ้าน แพงใหญ่	2	75
1023	4711020301	บ้าน เชือม	3	75
1024	4711020401	บ้าน กลาง	4	75
1025	4711020501	บ้าน นาโน	5	75
1026	4711020601	บ้าน คึม	6	75
1027	4711020701	บ้าน เชือม	7	75
1028	4711020801	บ้าน กลาง	8	75
1029	4711020901	บ้าน โนนแพง	9	75
1030	4711021001	บ้าน คึม	10	75
1031	4711021101	บ้าน เชือม	11	75
1032	4711021201	บ้าน กลาง	12	75
1033	4711030101	บ้าน กุดจอกน้อย	1	76
1034	4711030201	บ้าน วาใหญ่	2	76
1035	4711030301	บ้าน วาน้อย	3	76
1036	4711030401	บ้าน กุดจอกใหญ่	4	76
1037	4711030501	บ้าน โคกไม้ล้ม	5	76
1038	4711030601	บ้าน หนองบัวแดง	6	76
1039	4711030701	บ้าน ข้าวแป้ง	7	76
1040	4711030801	บ้าน บง	8	76
1041	4711030901	บ้าน วาใหญ่	9	76
1042	4711031001	บ้าน ดอนกลาง	10	76
1043	4711031201	บ้าน วาใหญ่	12	76
1044	4711031301	บ้าน โคกไม้ล้ม	13	76
1045	4711031401	บ้าน วาใหญ่	14	76
1046	4711040101	บ้าน โพนงาม	1	77
1047	4711040201	บ้าน โพนงาม	2	77
1048	4711040301	บ้าน ดงเสียว	3	77
1049	4711040401	บ้าน ท่าแร่	4	77
1050	4711040501	บ้าน ดงสาร	5	77
1051	4711040601	บ้าน เสาวัด	6	77
1052	4711040701	บ้าน ดงมะกุ้ม	7	77
1053	4711040801	บ้าน ชุมชนพัฒนา	8	77
1054	4711040901	บ้าน เกษมสมบูรณ์	9	77
1055	4711041001	บ้าน โพนงาม	10	77
1056	4711041101	บ้าน พลังใหม่	11	77
1057	4711041201	บ้าน เสาวัด	12	77
1058	4711041301	บ้าน ดงเสียว	13	77
1059	4711050101	บ้าน ท่าก้อน	1	78
1060	4711050201	บ้าน ท่าควาย	2	78
1061	4710070601	บ้าน สามแยกพิทักษ์	6	71
1062	4710070701	บ้าน สุขสำราญ	7	71
1063	4710070801	บ้าน ไทยเสรี	8	71
1064	4710070901	บ้าน สามแยกพิทักษ์ใต้	9	71
1065	4710071001	บ้าน ไทยประสงค์	10	71
1066	4710080101	บ้าน หนองกวั่ง	1	72
1067	4711060201	บ้าน นากะทาด	2	79
1068	4711060301	บ้าน สงเปือย	3	79
1069	4711060401	บ้าน โนนสวรรค์	4	79
1070	4711060501	บ้าน บะมะเกลือ	5	79
1071	4711060601	บ้าน โนนสมบูรณ์	6	79
1072	4711060801	บ้าน นาฮี	8	79
1073	4711060901	บ้าน นากะทาด	9	79
1074	4711070101	บ้าน วังม่วง	1	80
1075	4711070201	บ้าน บะหว้า	2	80
1076	4711070301	บ้าน บะยาวใหญ่	3	80
1077	4711070401	บ้าน เม่นน้อย	4	80
1078	4711070501	บ้าน บะยาวน้อย	5	80
1079	4711070601	บ้าน สี่แยกบริบูรณ์	6	80
1080	4711070701	บ้าน บะหว้า	7	80
1081	4711070801	บ้าน วังม่วง	8	80
1082	4711070901	บ้าน บะหว้า	9	80
1083	4711080101	บ้าน ถํ้าเต่า	1	81
1084	4711080201	บ้าน โนนจำปา	2	81
1085	4711080301	บ้าน ดอนทอย	3	81
1086	4711080401	บ้าน หนองผือ	4	81
1087	4711080501	บ้าน นาดอกไม้	5	81
1088	4711080601	บ้าน หนองสนุก	6	81
1089	4711080701	บ้าน หนองสามขา	7	81
1090	4711080801	บ้าน นาดอกไม้	8	81
1091	4711080901	บ้าน สามัคคี	9	81
1092	4711081001	บ้าน โนนจำปา	10	81
1093	4711520101	ชุมชน ท่าค้อพัฒนา	1	82
1094	4711520201	ชุมชน วัดจอมแจ้ง	2	82
1095	4711520301	ชุมชน อโศกพัฒนา	3	82
1096	4711520401	ชุมชน ชุมสาย	4	82
1097	4711520701	ชุมชน วัดทุ่ง	7	82
1098	4711520801	ชุมชน พรสวรรค์สันติสุข	8	82
1099	4711520901	ชุมชน นะวะ	9	82
1100	4711521001	ชุมชน ใต้ฝายน้ำจั้นพัฒนา	10	82
1101	4711521101	ชุมชน โนนอุดม	11	82
1102	4711521201	ชุมชน หงส์ฟ้าพัฒนา	12	82
1103	4711521301	ชุมชน เจ้าปู่	13	82
1104	4711521401	ชุมชน เศรษฐกิจ	14	82
1105	4711521501	ชุมชน บัวตูมบัวบาน	15	82
1106	4711521601	ชุมชน ดอนพอกพัฒนา	16	82
1107	4711521701	ชุมชน อากาศพัฒนา	17	82
1108	4712010101	บ้าน หัน	1	83
1109	4712010201	บ้าน ง่อน	2	83
1110	4712010301	บ้าน สนามชัย	3	83
1111	4712010401	บ้าน หวาย	4	83
1112	4712010501	บ้าน ดอนวังเวิน	5	83
1113	4712010601	บ้าน โนนค้อ	6	83
1114	4712010701	บ้าน หนองไผ่	7	83
1115	4712010801	บ้าน เปือย	8	83
1116	4712010901	บ้าน หนองทุ่ม	9	83
1117	4712011001	บ้าน หนองชาด	10	83
1118	4712011101	บ้าน สว่างแดนดิน	11	83
1119	4712011201	บ้าน โคกสว่าง	12	83
1120	4712011301	บ้าน ดงสวรรค์	13	83
1121	4712011401	บ้าน หนองพะเนาว์	14	83
1122	4712011501	บ้าน ดอนธงชัย	15	83
1123	4712011701	บ้าน หนองทุ่มน้อย	17	83
1124	4712011801	บ้าน โนนสวรรค์	18	83
1125	4712011901	บ้าน นาเจริญ	19	83
1126	4712012001	บ้าน โคกสว่างเหนือ	20	83
1127	4712012101	บ้าน ทานตะวัน	21	83
1128	4712012201	บ้าน ดงพระเจ้า	22	83
1129	4712012301	บ้าน หนองชาดทรายทอง	23	83
1130	4712012401	บ้าน สร้างแก้วพัฒนา	24	83
1131	4712012501	บ้าน หนองทุ่มพัฒนา	25	83
1132	4712012601	บ้าน ง่อนใหม่	26	83
1133	4712012701	บ้าน โนนสีทอง	27	83
1134	4712030101	บ้าน คำสะอาด	1	84
1135	4712030201	บ้าน ดงจันทู	2	84
1136	4712030301	บ้าน หนองหมากแซว	3	84
1137	4712030401	บ้าน ปลวก	4	84
1138	4712030501	บ้าน ยางคำ	5	84
1139	4712030601	บ้าน นาดินจี	6	84
1140	4712030701	บ้าน หนองไผ่	7	84
1141	4711050401	บ้าน ดอนแดง	4	78
1142	4711050501	บ้าน ดอนปอ	5	78
1143	4711050601	บ้าน โพนก่อ	6	78
1144	4711050701	บ้าน ท่าควาย	7	78
1145	4711050801	บ้าน ท่าก้อนเหนือ	8	78
1146	4711060101	บ้าน นาฮี	1	79
1147	4712040101	บ้าน ต้าย	1	85
1148	4712040201	บ้าน นาทม	2	85
1149	4712040301	บ้าน นาคูณ	3	85
1150	4712040401	บ้าน คำบอน	4	85
1151	4712040501	บ้าน คำไชยวาน	5	85
1152	4712040701	บ้าน ต้ายใหม่พัฒนา	7	85
1153	4712060101	บ้าน บงเหนือ	1	86
1154	4712060201	บ้าน ดอนหัน	2	86
1155	4712060301	บ้าน จำปา	3	86
1156	4712060401	บ้าน บาก	4	86
1157	4712060501	บ้าน ขาว	5	86
1158	4712060601	บ้าน โคกสวัสดี	6	86
1159	4712060701	บ้าน นาถ่อน	7	86
1160	4712060801	บ้าน หนองกุง	8	86
1161	4712060901	บ้าน โนนสะอาด	9	86
1162	4712061001	บ้าน พิมพ์พัฒนา	10	86
1163	4712061101	บ้าน บงเหนือนอก	11	86
1164	4712061201	บ้าน นาถ่อน	12	86
1165	4712070101	บ้าน โพนสูง	1	87
1166	4712070201	บ้าน คำชน	2	87
1167	4712070301	บ้าน ยางชุม	3	87
1168	4712070401	บ้าน โพนสวาง	4	87
1169	4712070501	บ้าน ค้อ	5	87
1170	4712070601	บ้าน ดงต้อง	6	87
1171	4712070701	บ้าน ดอนเชียงยืน	7	87
1172	4712070801	บ้าน คำบก	8	87
1173	4712070901	บ้าน ดอนเจริญ	9	87
1174	4712080101	บ้าน โคกสี	1	88
1175	4712080201	บ้าน โคกคอน	2	88
1176	4712080301	บ้าน โคกสว่าง	3	88
1177	4712080501	บ้าน บึงโนใน	5	88
1178	4712080601	บ้าน ดอนม่วย	6	88
1179	4712080701	บ้าน บึงโนนอก	7	88
1180	4712080801	บ้าน ท่าสะอาด	8	88
1181	4712080901	บ้าน สามแยก	9	88
1182	4712081001	บ้าน ตาล	10	88
1183	4712081101	บ้าน ป่ารักน้ำ	11	88
1184	4712081201	บ้าน ตาล 2	12	88
1185	4712081301	บ้าน สุขเกษม	13	88
1186	4712081401	บ้าน โคกคอน 2	14	88
1187	4712100101	บ้าน หนองหลวง	1	89
1188	4712100201	บ้าน โคกดินแดง	2	89
1189	4712100301	บ้าน หนองหลวงน้อย	3	89
1190	4712100401	บ้าน หนองผือ	4	89
1191	4712100501	บ้าน โคกสำราญ	5	89
1192	4712100601	บ้าน หนองย่างชิ้น	6	89
1193	4712100701	บ้าน นาอ้อม	7	89
1194	4712100801	บ้าน โคกน้ำเกลี้ยง	8	89
1195	4712100901	บ้าน โคกก่อง	9	89
1196	4712101101	บ้าน หนองเม็ก	11	89
1197	4712101201	บ้าน ไผ่หลวง	12	89
1198	4712110101	บ้าน กุดจิก	1	90
1199	4712110201	บ้าน บงใต้	2	90
1200	4712110301	บ้าน บ่อร้าง	3	90
1201	4712110401	บ้าน ยางงาม	4	90
1202	4712110501	บ้าน โนนรัง	5	90
1203	4712110601	บ้าน นาดอกไม้	6	90
1204	4712110701	บ้าน หนองกุง	7	90
1205	4712110801	บ้าน คำนาดี	8	90
1206	4712110901	บ้าน ต่อเขต	9	90
1207	4712111001	บ้าน ชุมชัย	10	90
1208	4712111101	บ้าน โคกสีนวล	11	90
1209	4712111201	บ้าน บงใต้พัฒนา	12	90
1210	4712111301	บ้าน บ่อร้าง	13	90
1211	4712111401	บ้าน กุดจิกสามัคคี	14	90
1212	4712111501	บ้าน ห้วยไร่สามัคคี	15	90
1213	4712120101	บ้าน ค้อใต้	1	91
1214	4712120201	บ้าน หนองแค	2	91
1215	4712120301	บ้าน ขาม	3	91
1216	4712120401	บ้าน ชุมพล	4	91
1217	4712120501	บ้าน คำเจริญ	5	91
1218	4712120601	บ้าน หนองโข่ย	6	91
1219	4712120701	บ้าน ท่าวัด	7	91
1220	4712120801	บ้าน นาสมบูรณ์	8	91
1221	4712120901	บ้าน ขามพัฒนา	9	91
1222	4712121001	บ้าน หนองแค 2	10	91
1223	4712130101	บ้าน พันนา	1	92
1224	4712130201	บ้าน โมน	2	92
1225	4712130301	บ้าน ถ่อน	3	92
1226	4712130401	บ้าน งิ้ว	4	92
1227	4712031001	บ้าน หนองหมากแซว	10	84
1228	4712031101	บ้าน ธาตุโสภา	11	84
1229	4712031201	บ้าน คำสะอาดพัฒนา	12	84
1230	4712031301	บ้าน ปลวก	13	84
1231	4712031402	บ้าน ปลวก	14	84
1232	4712131201	บ้าน พันนานคร	12	92
1233	4712140101	บ้าน แวง	1	93
1234	4712140201	บ้าน โนนเสาขวัญ	2	93
1235	4712140301	บ้าน ตาลเดี่ยว	3	93
1236	4712140401	บ้าน สร้างแป้น	4	93
1237	4712140403	ชุมชน 2 บ้านสร้างแป้น (ทต.ดอนเขือง)	4	93
1238	4712140404	ชุมชน 3 บ้านสร้างแป้น (ทต.ดอนเขือง)	4	93
1239	4712140405	ชุมชน 4 บ้านสร้างแป้น (ทต.ดอนเขือง)	4	93
1240	4712140501	บ้าน โคกสีไค	5	93
1241	4712140601	บ้าน สร้างดู่	6	93
1242	4712140602	ชุมชน 7 บ้านสร้างดู่ (ทต.ดอนเขือง)	6	93
1243	4712140603	ชุมชน 8 บ้านสร้างดู่ (ทต.ดอนเขือง)	6	93
1244	4712140604	ชุมชน 9 บ้านสร้างดู่ (ทต.ดอนเขือง)	6	93
1245	4712140701	บ้าน โนนเรือ	7	93
1246	4712140801	บ้าน นางัว	8	93
1247	4712140901	บ้าน โพนงาม	9	93
1248	4712141001	บ้าน ดอนเขือง	10	93
1249	4712141002	ชุมชน 5 บ้านดอนเขือง (ทต.ดอนเขือง)	10	93
1250	4712141003	ชุมชน 6 บ้านดอนเขือง (ทต.ดอนเขือง)	10	93
1251	4712141101	บ้าน โนนแสนสุข	11	93
1252	4712150101	บ้าน ทรายมูล	1	94
1253	4712150201	บ้าน ม้า	2	94
1254	4712150301	บ้าน เตาไห	3	94
1255	4712150401	บ้าน สร้างแก้ว	4	94
1256	4712150501	บ้าน คำเม็ก	5	94
1257	4712150601	บ้าน ดอนย่านาง	6	94
1258	4712150701	บ้าน หนองกุง	7	94
1259	4712150801	บ้าน หนองหว้า	8	94
1260	4712160101	บ้าน ตาลโกน	1	95
1261	4712160201	บ้าน โคกพุทธา	2	95
1262	4712160301	บ้าน โคกกลาง	3	95
1263	4712160401	บ้าน เล่า	4	95
1264	4712160501	บ้าน โคกสุวรรณ	5	95
1265	4712160601	บ้าน หนองตอกแป้น	6	95
1266	4712160701	บ้าน หนองแสนแปน	7	95
1267	4712160801	บ้าน หนองดินดำ	8	95
1268	4712160901	บ้าน หนองแสง	9	95
1269	4712161001	บ้าน ตาลโกน	10	95
1270	4712161101	บ้าน โคกพุทธา	11	95
1271	4712170101	บ้าน ตาลเนิ้ง	1	96
1272	4712170201	บ้าน หนองหลักช้าง	2	96
1273	4712170301	บ้าน นาเตียง	3	96
1274	4712170401	บ้าน หนองหวาย	4	96
1275	4712170501	บ้าน ดงมีชัย	5	96
1276	4712170601	บ้าน หนองผือ	6	96
1277	4712170701	บ้าน ดงสวรรค์	7	96
1278	4712170801	บ้าน โนนตูม	8	96
1279	4712170901	บ้าน ตาลนิ้ง	9	96
1280	4712200101	บ้าน ธาตุทอง	1	113
1281	4712200201	บ้าน หินโงม	2	113
1282	4712200401	บ้าน หนองหอย	4	113
1283	4712200501	บ้าน คันชา	5	113
1284	4712200601	บ้าน โคกหลวง	6	113
1285	4712200701	บ้าน เดิด	7	113
1286	4712200801	บ้าน เดื่อ	8	113
1287	4712210101	บ้าน ถ่อน	1	114
1288	4712210201	บ้าน หนามแท่งใหญ่	2	114
1289	4712210301	บ้าน หนองตาล	3	114
1290	4712210401	บ้าน หนามแท่งน้อย	4	114
1291	4712210501	บ้าน คำเจริญ	5	114
1292	4712210601	บ้าน ทุ่งปลากัด	6	114
1293	4712210701	บ้าน หนองบัวแพ	7	114
1294	4712210801	บ้าน ทุ่งปลากัดน้อย	8	114
1295	4712210901	บ้าน โพธิ์ชัย	9	114
1296	4712211001	บ้าน โคกเจริญ	10	114
1297	4712520101	ชุมชน หนองคูพัฒนา	1	115
1298	4712520201	ชุมชน ศรีสุพรรณ	2	115
1299	4712520301	ชุมชน สนามชัย	3	115
1300	4712520401	ชุมชน สว่างสามัคคี	4	115
1301	4712520601	ชุมชน โคกสว่างพัฒนา	6	115
1302	4712520701	ชุมชน คุรุราษฎ์พัฒนา	7	115
1303	4712130501	บ้าน แย้	5	92
1304	4712130701	บ้าน หนองหอยคัน	7	92
1305	4712130801	บ้าน หนองปลาเข็ง	8	92
1306	4712130901	บ้าน หนองไผ่ยาว	9	92
1307	4712131001	บ้าน พันนาใต้	10	92
1308	4712131101	บ้าน เมืองทอง	11	92
1309	4713010401	บ้าน โคกกลาง	4	116
1310	4713010501	บ้าน หนองใส	5	116
1311	4713010601	บ้าน พรเจริญ	6	116
1312	4713010701	บ้าน ทันสมัย	7	116
1313	4713010801	บ้าน ไทยเจริญ	8	116
1314	4713010901	บ้าน โนนสะอาด	9	116
1315	4713010902	บ้าน โนนสะอาด (ทต.ส่องดาว)	9	116
1316	4713011001	บ้าน หนองแดง	10	116
1317	4713011002	บ้าน หนองแดง (ทต.ส่องดาว)	10	116
1318	4713011101	บ้าน หนองแซง	11	116
1319	4713011102	บ้าน หนองแซง (ทต.ส่องดาว)	11	116
1320	4713011201	บ้าน รักษาดินแดน	12	116
1321	4713020101	บ้าน ท่าศิลา	1	117
1322	4713020201	บ้าน ภูตะคาม	2	117
1323	4713020301	บ้าน ชัยชนะ	3	117
1324	4713020401	บ้าน คำก้าว	4	117
1325	4713020501	บ้าน สีสุก	5	117
1326	4713020601	บ้าน ท่าวารี	6	117
1327	4713020701	บ้าน หนองลุมพุก	7	117
1328	4713020801	บ้าน อุดมพัฒนา	8	117
1329	4713020901	บ้าน เจริญชัย	9	117
1330	4713021001	บ้าน ห้วยโมง	10	117
1331	4713021101	บ้าน ทุ่งอินทร์แปลง	11	117
1332	4713021201	บ้าน ท่าดินแดงพัฒนา	12	117
1333	4713021301	บ้าน ทุ่งสวรรค์	13	117
1334	4713030101	บ้าน ดงแสนตอ	1	118
1335	4713030201	บ้าน เหล่าใหญ่	2	118
1336	4713030301	บ้าน โคกสะอาด	3	118
1337	4713030401	บ้าน วัฒนา	4	118
1338	4713030501	บ้าน นาสีนวล	5	118
1339	4713030601	บ้าน กุดแสง	6	118
1340	4713030701	บ้าน ทุ่งบ่อ	7	118
1341	4713030801	บ้าน โพนศรี	8	118
1342	4713030901	บ้าน เหล่าสุขสันต์	9	118
1343	4713040101	บ้าน ท่าวัด	1	119
1344	4713040201	บ้าน ถ้ำติ้ว	2	119
1345	4713040301	บ้าน หนองม่วง	3	119
1346	4713040501	บ้าน บ่อแกใหญ่	5	119
1347	4713040601	บ้าน ปทุมวาปี	6	119
1348	4713040701	บ้าน โพนสวาง	7	119
1349	4713040702	บ้าน โพนสวาง (ทต.ส่องดาว)	7	119
1350	4713040801	บ้าน หนองแวง	8	119
1351	4713040901	บ้าน หนองเจริญ	9	119
1352	4713041001	บ้าน โนนฉิม	10	119
1353	4713041101	บ้าน ทรายทอง	11	119
1354	4713041201	บ้าน ดงสร้างคำ	12	119
1355	4714010101	บ้าน เต่างอย	1	120
1356	4714010201	บ้าน เต่างอยเหนือ	2	120
1357	4714010301	บ้าน โคกงอย	3	120
1358	4714010401	บ้าน นางอย	4	120
1359	4714010501	บ้าน โพนปลาโหล	5	120
1360	4714010601	บ้าน นํ้าพุงสามัคคี	6	120
1361	4714010701	บ้าน เต่างอยใต้	7	120
1362	4714020101	บ้าน บึงทวาย	1	121
1363	4714020201	บ้าน บึงน้อย	2	121
1364	4714020301	บ้าน หนองน้ำคำ	3	121
1365	4714020401	บ้าน ตากแดด	4	121
1366	4714020501	บ้าน หนองบัว	5	121
1367	4714020601	บ้าน นาเลา	6	121
1368	4714020701	บ้าน ดงหลวง	7	121
1369	4714020801	บ้าน โนนสะอาด	8	121
1370	4714020901	บ้าน หนองสลาม	9	121
1371	4714030101	บ้าน นาอ่าง	1	122
1372	4714030201	บ้าน คำข่า	2	122
1373	4714030301	บ้าน นาตาล	3	122
1374	4714030401	บ้าน ม่วงคำ	4	122
1375	4714030501	บ้าน โคกสะอาด	5	122
1376	4714030601	บ้าน โนนเจริญ	6	122
1377	4714030701	บ้าน อ่างคำ	7	122
1378	4714040101	บ้าน จันทร์เพ็ญ	1	123
1379	4714040201	บ้าน จันทร์เพ็ญ	2	123
1380	4714040301	บ้าน บึงสา	3	123
1381	4714040401	บ้าน ห้วยหาด	4	123
1382	4714040501	บ้าน กวนบุ่น	5	123
1383	4714040601	บ้าน โคกกลาง	6	123
1384	4712520901	ชุมชน ประชาสุขสันต์	9	115
1385	4713010101	บ้าน ส่องดาว	1	116
1386	4713010102	บ้าน ส่องดาว (ทต.ส่องดาว)	1	116
1387	4713010201	บ้าน ธวัชชัย	2	116
1388	4713010202	บ้าน ธวัชชัย (ทต.ส่องดาว)	2	116
1389	4713010301	บ้าน หนองกุง	3	116
1390	4715010601	บ้าน ห้วยหีบ	6	124
1391	4715010701	บ้าน ห้วยแคน	7	124
1392	4715010801	บ้าน ตองโขบน้อย	8	124
1393	4715011001	บ้าน ใหม่ศรีสุพรรณ	10	124
1394	4715011101	บ้าน ห้วยหีบเหนือ	11	124
1395	4715011201	บ้าน ใหม่พัฒนา	12	124
1396	4715011301	บ้าน หนองบัวงาม	13	124
1397	4715011401	บ้าน โคกศรีสุพรรณ	14	124
1398	4715011501	บ้าน ตองโขบเหนือ	15	124
1399	4715011601	บ้าน ใหม่นามน	16	124
1400	4715011701	บ้าน นาดอย	17	124
1401	4715011801	บ้าน ห้วยหีบรุ่งอรุณ	18	124
1402	4715020101	บ้าน โพนค้อ	1	125
1403	4715020201	บ้าน โพนไฮ	2	125
1404	4715020301	บ้าน ดง	3	125
1405	4715020401	บ้าน หนองเหียน	4	125
1406	4715020501	บ้าน เหล่า	5	125
1407	4715020601	บ้าน ห้วยยาง	6	125
1408	4715020701	บ้าน เหล่าเหนือ	7	125
1409	4715020801	บ้าน ดงน้อย	8	125
1410	4715020901	บ้าน ห้วยยางเหนือ	9	125
1411	4715021001	บ้าน โพนสูง	10	125
1412	4715021101	บ้าน น้อยหนองไผ่สวน	11	125
1413	4715030101	บ้าน ด่านม่วงคำ	1	126
1414	4715030201	บ้าน กลาง	2	126
1415	4715030301	บ้าน ลาดค้อ	3	126
1416	4715030401	บ้าน ลาดดู่	4	126
1417	4715030501	บ้าน ม่วงไข่	5	126
1418	4715030701	บ้าน ป่าขาว	7	126
1419	4715030801	บ้าน ป่าปอ	8	126
1420	4715030901	บ้าน ม่วงไข่น้อย	9	126
1421	4715031001	บ้าน ลาดดู่โคก	10	126
1422	4715031101	บ้าน น้อยหนองกอม	11	126
1423	4715040101	บ้าน แมด	1	127
1424	4715040201	บ้าน นาท่ม	2	127
1425	4715040301	บ้าน หนองสระพัง	3	127
1426	4715040401	บ้าน โพนทอง	4	127
1427	4715040501	บ้าน โนนมาลา	5	127
1428	4715040601	บ้าน โคกนาดี	6	127
1429	4715040701	บ้าน ป่าไร่	7	127
1430	4715040801	บ้าน โนนน้ำคำ	8	127
1431	4715040901	บ้าน พรหมศรีธาตุ	9	127
1432	4715041001	บ้าน น้อยดอนปอ	10	127
1433	4715041101	บ้าน โพนทองวัฒนา	11	127
1434	4715041201	บ้าน แมดน้อย	12	127
1435	4715041301	บ้าน แสงจันทร์	13	127
1436	4716010101	บ้าน เหล่า	1	128
1437	4716010201	บ้าน ดงบัง (ม.2)	2	128
1438	4716010301	บ้าน ถ่อน	3	128
1439	4716010401	บ้าน คำเม็ก	4	128
1440	4716010501	บ้าน หนองแวง (ม.5)	5	128
1441	4716010601	บ้าน ดงบาก (ม.6)	6	128
1442	4716010701	บ้าน โพนบก	7	128
1443	4716010901	บ้าน คำเม็กใหม่	9	128
1444	4716011001	บ้าน หนองแวง (ม.10)	10	128
1445	4716011101	บ้าน โพนใหม่	11	128
1446	4716011201	บ้าน ดงบาก (ม.12)	12	128
1447	4716011301	บ้าน เหล่าอุดม	13	128
1448	4716011401	บ้าน ดงบาก (ม.14)	14	128
1449	4716011501	บ้าน ดงบัง (ม.15)	15	128
1450	4716011601	บ้าน หนองแวง (ม.16)	16	128
1451	4716011701	บ้าน เหล่าพัฒนา	17	128
1452	4716020101	บ้าน เจริญศิลป์	1	129
1453	4716020201	บ้าน เจริญศิลป์	2	129
1454	4716020301	บ้าน ทุ่งคำ	3	129
1455	4716020401	บ้าน หนองฮังแหลว	4	129
1456	4716020501	บ้าน แกดำ	5	129
1457	4716020601	บ้าน นาดี	6	129
1458	4716020701	บ้าน สร้างฟาก (ม.7)	7	129
1459	4716020801	บ้าน กุดนาขาม (ม.8)	8	129
1460	4716020901	บ้าน กุดนาขาม (ม.9)	9	129
1461	4716021001	บ้าน โนนคำพัฒนา	10	129
1462	4716021101	บ้าน สร้างฟาก (ม.11)	11	129
1463	4716030101	บ้าน ดอนสร้างไพร	1	130
1464	4716030201	บ้าน ทุ่งแก	2	130
1465	4716030301	บ้าน หนองน้อย	3	130
1466	4714040801	บ้าน นาหลวง	8	123
1467	4715010101	บ้าน ตองโขบ	1	124
1468	4715010201	บ้าน โคก	2	124
1469	4715010301	บ้าน นาสีนวล	3	124
1470	4715010401	บ้าน นามน	4	124
1471	4715010501	บ้าน หนองแข้	5	124
1472	4716031101	บ้าน ทุ่งมน	11	130
1473	4716040101	บ้าน โคกศิลา (ม.1)	1	131
1474	4716040201	บ้าน โคกสิลา (ม.2)	2	131
1475	4716040301	บ้าน หนองทุ่ม	3	131
1476	4716040401	บ้าน คำบอน	4	131
1477	4716040501	บ้าน หนองโจด	5	131
1478	4716040601	บ้าน ปลวก	6	131
1479	4716040701	บ้าน โคกศิลา (ม.7)	7	131
1480	4716040801	บ้าน โคกศิลา (ม.8)	8	131
1481	4716050101	บ้าน หนองแปน  (ม.1)	1	132
1482	4716050201	บ้าน ทุ่ง	2	132
1483	4716050301	บ้าน คำเจริญ	3	132
1484	4716050401	บ้าน ดงสง่า	4	132
1485	4716050501	บ้าน นาสีนวล (ม.5)	5	132
1486	4716050701	บ้าน ดงพัฒนา	7	132
1487	4716050801	บ้าน ทรายทอง	8	132
1488	4716050901	บ้าน นาสีนวล (ม.9)	9	132
1489	4716051001	บ้าน หนองแปน (ม.10)	10	132
1490	4716051101	บ้าน นาสีนวลใต้	11	132
1491	4716510101	ชุมชน ศิริราษฎร์	1	133
1492	4716510201	ชุมชน เจริญสุขสันต์	2	133
1493	4716510301	ชุมชน เจริญพัฒนา	3	133
1494	4716510401	ชุมชน ศิริประชา	4	133
1495	4716510501	ชุมชน เจริญศิลป์วิทยา	5	133
1496	4716510601	ชุมชน ม่วงงาม	6	133
1497	4716510701	ชุมชน เกษตรยั่งยืน	7	133
1498	4716510801	ชุมชน เกษตรสมบูรณ์	8	133
1499	4716510901	ชุมชน เกษตรก้าวหน้า	9	133
1500	4716511001	ชุมชน วัดใหม่เจริญศิลป์	10	133
1501	4716511101	ชุมชน ช่างศิลป์	11	133
1502	4716511201	ชุมชน น้อยพัฒนา	12	133
1503	4716511301	ชุมชน ชัยชนะ	13	133
1504	4716511401	ชุมชน เจริญรุ่งเรือง	14	133
1505	4716511501	ชุมชน สมานมิตร	15	133
1506	4716511601	ชุมชน ใหม่ชัยเจริญ	16	133
1507	4716511701	ชุมชน ยิ่งเจริญ	17	133
1508	4716511801	ชุมชน พัฒนา	18	133
1509	4717010101	บ้าน อ้อมแก้ว	1	134
1510	4717010201	บ้าน โพนน้อย	2	134
1511	4717010301	บ้าน ปูพื้ม	3	134
1512	4717010501	บ้าน วังปลาเซีอม	5	134
1513	4717010601	บ้าน นาจาน	6	134
1514	4717010701	บ้าน อ้อมแก้วน้อย	7	134
1515	4717010801	บ้าน ใหม่ไชยา	8	134
1516	4717010901	บ้าน นาจานใหม่	9	134
1517	4717020101	บ้าน นาแก้ว	1	135
1518	4717020201	บ้าน นาเดื่อ	2	135
1519	4717020301	บ้าน กลาง	3	135
1520	4717020401	บ้าน หนองผือ	4	135
1521	4717020501	บ้าน หนองกระบอก	5	135
1522	4717020601	บ้าน โคกแก้ว	6	135
1523	4717020701	บ้าน เทพนิมิต	7	135
1524	4717020801	บ้าน ใหม่หนองผือ	8	135
1525	4717020901	บ้าน นาแก้วน้อย	9	135
1526	4717021001	บ้าน กลางใหม่	10	135
1527	4717021101	บ้าน นาเดื่อน้อย	11	135
1528	4717021201	บ้าน ใหม่หนองกระบอก	12	135
1529	4717021301	บ้าน นาแก้วเหนือ	13	135
1530	4717030101	บ้าน นาตงใหญ่	1	136
1531	4717030201	บ้าน โพนแคใหณ่	2	136
1532	4717030301	บ้าน ดอนดู่	3	136
1533	4717030401	บ้าน ปุ่งน้อย	4	136
1534	4717030501	บ้าน ปุงใหญ่	5	136
1535	4717030601	บ้าน นาตงน้อย	6	136
1536	4717030701	บ้าน ป่าผาง	7	136
1537	4717030801	บ้าน บึงศาลา	8	136
1538	4717030901	บ้าน โพนแคน้อย	9	136
1539	4717031001	บ้าน ปุ่งวัฒนา	10	136
1540	4717031101	บ้าน โพนแคกลาง	11	136
1541	4717031201	บ้าน โพนนาแก้ว	12	136
1542	4717040101	บ้าน ท่าศาลา	1	137
1543	4717040201	บ้าน โพนงามโคก	2	137
1544	4717040301	บ้าน โพนงามท่า	3	137
1545	4717040401	บ้าน น้ำพุ	4	137
1546	4716030501	บ้าน หนองแสง	5	130
1547	4716030601	บ้าน หนองจาน	6	130
1548	4716030701	บ้าน ทุ่งมน	7	130
1549	4716030801	บ้าน โสก	8	130
1550	4716030901	บ้าน โคกไชยวานน้อย	9	130
1551	4716031001	บ้าน วังอ้อยหนู	10	130
1552	4717050201	บ้าน เชียงสือน้อย	2	138
1553	4717050301	บ้าน โนนกุง	3	138
1554	4717050401	บ้าน ท่าสาวคอย	4	138
1555	4717050501	บ้าน อุดมวัฒนา	5	138
1556	4717050601	บ้าน โนนสามัคคี	6	138
1557	4717050701	บ้าน โนนประดู่	7	138
1558	4717050801	บ้าน โนนกุงพัฒนา	8	138
1559	4718010101	บ้าน สร้างค้อ	1	139
1560	4718010301	บ้าน ต้อน	3	139
1561	4718010401	บ้าน นายอ	4	139
1562	4718010501	บ้าน สร้างแก้ว	5	139
1563	4718010601	บ้าน นาคำกลาง	6	139
1564	4718010701	บ้าน ใหม่พัฒนา	7	139
1565	4718010801	บ้าน โนนหัวช้าง	8	139
1566	4718010901	บ้าน ภูพานทอง	9	139
1567	4718011001	บ้าน ชมภูพาน	10	139
1568	4718011101	บ้าน ดอนแคน	11	139
1569	4718011201	บ้าน สร้างค้อ	12	139
1570	4718011301	บ้าน สะพานสาม	13	139
1571	4718011401	บ้าน จัดสรร	14	139
1572	4718011501	บ้าน เชียงแสนพัฒนา	15	139
1573	4718011601	บ้าน ชมพูพานเหนือ	16	139
1574	4718011701	บ้าน ไทรทอง	17	139
1575	4718011801	บ้าน โนนสวนป่า	18	139
1576	4718011901	บ้าน โนนสำราญ	19	139
1577	4718012001	บ้าน โพธิ์ชัยพัฒนา	20	139
1578	4718012101	บ้าน อุดมทรัพย์	21	139
1579	4718012201	บ้าน ชมพูพานกลาง	22	139
1580	4718012301	บ้าน ถ้ำศรีแก้ว	23	139
1581	4718020101	บ้าน หลุบเลา	1	104
1582	4718020201	บ้าน หลุบเลาน้อย	2	104
1583	4718020301	บ้าน ฮ่องสิม	3	104
1584	4718020401	บ้าน ด้านตึง	4	104
1585	4718020501	บ้าน หล่ม	5	104
1586	4718020601	บ้าน จัดระเบียบ	6	104
1587	4718020701	บ้าน กกแต้	7	104
1588	4718020901	บ้าน ฮ่องสิมพัฒนา	9	104
1589	4718021001	บ้าน หลุมเลาพัฒนา	10	104
1590	4718021101	บ้าน น้อยตาจี	11	104
1591	4718021201	บ้าน ภูน้อยพัฒนา	12	104
1592	4718021301	บ้าน ชลประทาน	13	104
1593	4718021401	บ้าน เสียวพัฒนา	14	104
1594	4718021501	บ้าน หลุมเลานาจาน	15	104
1595	4718030101	บ้าน โคกภูเก่า	1	105
1596	4718030201	บ้าน โคกภูใหม่	2	105
1597	4718030301	บ้าน ยางโล้น	3	105
1598	4718030401	บ้าน นางเติ่ง	4	105
1599	4718030501	บ้าน หนองส่าน	5	105
1600	4718030601	บ้าน คำเพิ่ม	6	105
1601	4718030701	บ้าน สวนสวรรค์	7	105
1602	4718030801	บ้าน โนนคอกวัว	8	105
1603	4718030901	บ้าน ท่าเจริญ	9	105
1604	4718031001	บ้าน บ่อเดือนห้า	10	105
1605	4718031101	บ้าน หนองส่าน	11	105
1606	4718031201	บ้าน ยางโล้นสามัคคี	12	105
1607	4718031301	บ้าน นางเติ่งสามัคคี	13	105
1608	4718031401	บ้าน หนองส่านพัฒนา	14	105
1609	4718031501	บ้าน ภูพาน	15	105
1610	4718031601	บ้าน ยางโล้นพัฒนา	16	105
1611	4718031701	บ้าน โคกภูสามัคคี	17	105
1612	4718031801	บ้าน คำเพิ่มใหม่	18	105
1613	4718040101	บ้าน กกปลาสิว	1	106
1614	4718040201	บ้าน นาขี้นาค	2	106
1615	4718040301	บ้าน หนองครอง	3	106
1616	4718040401	บ้าน กกโด่	4	106
1617	4718040501	บ้าน นาผาง	5	106
1618	4718040701	บ้าน นาเจริญ	7	106
1619	4718040801	บ้าน โพนบก	8	106
1620	4718040901	บ้าน โนนเจริญ	9	106
1621	4701020101	บ้าน ดงมะไฟ	1	97
1622	4701021201	บ้าน ดงมะไฟพัฒนา	12	97
1623	4701061601	บ้าน ป่าหว้านทุ่งพัฒนา	16	100
1624	4701120201	บ้าน ห้วยยาง	2	1
1625	4717040601	บ้าน โพนบก	6	137
1626	4717040701	บ้าน จอมแจ้ง	7	137
1627	4717040801	บ้าน บึงประชาราษฎร์	8	137
1628	4701040801	บ้าน หนองจี่เต่า	8	99
1629	4717040901	บ้าน โพนงามโคกใหม่	9	137
1630	4717041001	บ้าน แป้นใหม่	10	137
1631	4717050101	บ้าน เชียงสือ	1	138
1632	4702030301	บ้าน นาเพียงใหม่	3	12
1633	4702041401	บ้าน โนนรุ่งเรือง	14	13
1634	4702510501	ชุมชน มเหศักดิ์รักษา	5	15
1635	4703030601	บ้าน เชิงดอย	6	17
1636	4703031201	บ้าน หนองค้าพัฒนา	12	17
1637	4703510801	ชุมชน หนองสองหางก้าวหน้าพัฒนา	8	19
1638	4704031001	บ้าน พอกใหญ่สามัคคี	10	22
1639	4704041801	บ้าน โนนสูง	18	23
1640	4704041901	บ้าน หนองไผ่	19	23
1641	4704060901	บ้าน ดอนขาว	9	25
1642	4704070801	บ้าน หนองผือน้อย	8	26
1643	4704090901	บ้าน นาตากางเหนือ	9	28
1644	4705010101	บ้าน พังโคน	1	30
1645	4705011001	บ้าน นาเหมืองใหญ่	10	30
1646	4705040201	บ้าน ไฮหย่อง	2	33
1647	4705050501	บ้าน ขัวขอนแคน	5	34
1648	4706010801	บ้าน ขอนขว้าง	8	36
1649	4706011301	บ้าน ดงศรีชมภู	13	36
1650	4706041601	บ้าน ภูวงใหม่พัฒนา	16	39
1651	4707020101	บ้าน หนองผักเทียม	1	43
1652	4707020801	บ้าน หนองปลิงใหม่	8	43
1653	4707040301	บ้าน หนองปลิงพุ่ม	3	45
1654	4708021001	บ้าน ปานเจริญ	10	47
1655	4708031201	บ้าน ส้งเปลือยสอง	12	48
1656	4708050601	บ้าน สามแยกขันอาสา	6	50
1657	4708050701	บ้าน หนองบัวงาม	7	50
1658	4708061401	บ้าน ธาตุใหม่พัฒนา	14	51
1659	4708081101	บ้าน ร่มเย็นพัฒนา	11	53
1660	4708110501	บ้าน หนองแฝก	5	56
1661	4708130401	บ้าน สามัคคี	4	111
1662	4708140501	บ้าน โคกก่อง	5	58
1663	4708521101	ชุมชน ศูนย์ราชการ	11	59
1664	4709020901	บ้าน หนองผามเรือ	9	61
1665	4709040501	บ้าน สามแยกพัฒนา	5	63
1666	4709040901	บ้าน ดงบัง	9	63
1667	4709041001	บ้าน โนนไทรทอง	10	63
1668	4710010701	บ้าน ประชาสามัคคี	7	65
1669	4710031101	บ้าน ดงห้วยเปลือย	11	67
1670	4710060601	บ้าน ประชาสรรค์	6	70
1671	4710070501	บ้าน พุทธรักษา	5	71
1672	4711011201	บ้าน นาเมืองน้อย	12	74
1673	4711031101	บ้าน หนองบัวแดงเหนือ	11	76
1674	4711050301	บ้าน นาหวาย	3	78
1675	4711060701	บ้าน ทุ่งพัฒนา	7	79
1676	4711520501	ชุมชน วัดกลางพระแก้ว	5	82
1677	4712011601	บ้าน น้อยหนองบัว	16	83
1678	4712030801	บ้าน คำสะอาด 2	8	84
1679	4712040601	บ้าน ดอนม่วงไข่	6	85
1680	4712080401	บ้าน หนองไผ่	4	88
1681	4712101001	บ้าน หนองหลวงวัฒนา	10	89
1682	4712130601	บ้าน คำตานา	6	92
1683	4712140402	ชุมชน 1 บ้านสร้างแป้น (ทต.ดอนเขือง)	4	93
1684	4712200301	บ้าน โนนสร้างไพร	3	113
1685	4712520501	ชุมชน ออมสินพัฒนา	5	115
1686	4712520801	ชุมชน สันติสุข	8	115
1687	4713010402	บ้าน โคกกลาง (ทต.ส่องดาว)	4	116
1688	4713040401	บ้าน บ่อแกน้อย	4	119
1689	4714021001	บ้าน เหล่าสามัคคี	10	121
1690	4714040701	บ้าน สามัคคี	7	123
1691	4715010901	บ้าน ห้วยแคนน้อย	9	124
1692	4715030601	บ้าน หนองนางกอม	6	126
1693	4716010801	บ้าน หนองผือ	8	128
1694	4716021201	บ้าน เจริญศิลป์	12	129
1695	4716030401	บ้าน โคกไชยวาน	4	130
1696	4716050601	บ้าน นาสีนวล (ม.6)	6	132
1697	4717010401	บ้าน โพนใหญ่	4	134
1698	4717021401	บ้าน นาแก้วสามัคคี	14	135
1699	4717040501	บ้าน แป้น	5	137
1700	4718010201	บ้าน สร้างค้อน้อย	2	139
1701	4718020801	บ้าน น้อยโนนสวรรค์	8	104
1702	4701180501	บ้าน สายปลาหลาย	5	6
1703	4701210801	บ้าน โคกก่อง	8	8
1704	4701540501	ชุมชน ตลาดราชดำเนิน	5	109
1705	4702010601	บ้าน กุสุมาลย์	6	10
1706	4702011001	บ้าน กุสุมาลย์	10	10
1707	4701061401	บ้าน เชียงเครือวัดใหญ่	14	100
1708	4701120701	บ้าน พะเนาว์	7	1
1709	4701121101	บ้าน หนองบัวทอง	11	1
1710	4701150601	บ้าน เหล่านกยูง	6	3
1711	4701511401	ชุมชน วัดแจ้งศรีบุญเรือง	14	108
1712	4705010201	บ้าน นาเหมือง	2	30
1713	4706021501	บ้าน โค้งป่ากล้วย	15	37
1714	4710080801	บ้าน ใหม่คำศรีชมชื่น	8	72
1715	4711520601	ชุมชน โรงเรียนบ้านอากาศ	6	82
1716	4712030901	บ้าน แสงตะวัน	9	84
1717	4718040601	บ้าน โพนแพง	6	106
57	4701090301	บ้าน หนองนางเลิศ	3	102
1718		บ้าน โนนแต้ใหม่	23	51
722	4708042001	บ้าน นาจารใหม่พัฒนา	20	49
257	4702031101	บ้าน นาเพียงใหม่	11	12
1724	0000000000	ชุมชน หนองมันปลา	31	107
1725	x	บ้าน น้ำบุ้นใหม่พัฒนา	22	49
1726	xx	บ้าน นามคอยพัฒนา	23	49
1727	xxx	ชุมชน วัดพระธาตุเชิงชุม	5	107
1728	xxxx	ชุมชน หนองสนม1	26	107
1730	xxxxx	ชุมชน หนองสนม2	48	107
1731	xxxxxx	ชุมชน วัดศรีสะเกษ	9	107
1732	xxxxxxx	ชุมชน วัดสะพานคำ	13	107
1733	xxxxxxxx	ชุมชน วัดโพธิ์ชัย	10	107
1736	xxxxxxxxx	ชุมชน หนองหารหลวง	4	107
1738	xxxxxxxxxx	ชุมชน วัดเหนือ	45	107
1740	xxxxxxxxxxx	ชุมชน วัดศรีโพนเมือง	20	107
1742	xxxxxxxxxxxx	ชุมชน ห้วยโมงพัฒนา	25	107
\.


--
-- TOC entry 5546 (class 0 OID 0)
-- Dependencies: 222
-- Name: amphoes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.amphoes_id_seq', 1, false);


--
-- TOC entry 5547 (class 0 OID 0)
-- Dependencies: 264
-- Name: assistance_request_equipment_categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.assistance_request_equipment_categories_id_seq', 1, false);


--
-- TOC entry 5548 (class 0 OID 0)
-- Dependencies: 266
-- Name: assistance_request_materials_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.assistance_request_materials_id_seq', 1, false);


--
-- TOC entry 5549 (class 0 OID 0)
-- Dependencies: 262
-- Name: assistance_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.assistance_requests_id_seq', 1, false);


--
-- TOC entry 5550 (class 0 OID 0)
-- Dependencies: 280
-- Name: disability_types_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.disability_types_id_seq', 1, false);


--
-- TOC entry 5551 (class 0 OID 0)
-- Dependencies: 246
-- Name: equipment_categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.equipment_categories_id_seq', 1, false);


--
-- TOC entry 5552 (class 0 OID 0)
-- Dependencies: 250
-- Name: equipment_images_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.equipment_images_id_seq', 1, false);


--
-- TOC entry 5553 (class 0 OID 0)
-- Dependencies: 242
-- Name: equipment_statuses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.equipment_statuses_id_seq', 1, false);


--
-- TOC entry 5554 (class 0 OID 0)
-- Dependencies: 244
-- Name: equipment_types_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.equipment_types_id_seq', 1, false);


--
-- TOC entry 5555 (class 0 OID 0)
-- Dependencies: 248
-- Name: equipments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.equipments_id_seq', 1, false);


--
-- TOC entry 5556 (class 0 OID 0)
-- Dependencies: 238
-- Name: facilities_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.facilities_id_seq', 1, true);


--
-- TOC entry 5557 (class 0 OID 0)
-- Dependencies: 260
-- Name: fiscal_year_equipment_category_assignments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.fiscal_year_equipment_category_assignments_id_seq', 1, false);


--
-- TOC entry 5558 (class 0 OID 0)
-- Dependencies: 258
-- Name: fiscal_year_material_assignments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.fiscal_year_material_assignments_id_seq', 1, false);


--
-- TOC entry 5559 (class 0 OID 0)
-- Dependencies: 256
-- Name: fiscal_years_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.fiscal_years_id_seq', 1, false);


--
-- TOC entry 5560 (class 0 OID 0)
-- Dependencies: 284
-- Name: households_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.households_id_seq', 1, false);


--
-- TOC entry 5561 (class 0 OID 0)
-- Dependencies: 254
-- Name: material_inventories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.material_inventories_id_seq', 1, false);


--
-- TOC entry 5562 (class 0 OID 0)
-- Dependencies: 252
-- Name: materials_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.materials_id_seq', 1, false);


--
-- TOC entry 5563 (class 0 OID 0)
-- Dependencies: 282
-- Name: members_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.members_id_seq', 1, false);


--
-- TOC entry 5564 (class 0 OID 0)
-- Dependencies: 278
-- Name: patient_types_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.patient_types_id_seq', 1, false);


--
-- TOC entry 5565 (class 0 OID 0)
-- Dependencies: 228
-- Name: permissions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.permissions_id_seq', 1, false);


--
-- TOC entry 5566 (class 0 OID 0)
-- Dependencies: 236
-- Name: positions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.positions_id_seq', 1, false);


--
-- TOC entry 5567 (class 0 OID 0)
-- Dependencies: 274
-- Name: prefixes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.prefixes_id_seq', 1, false);


--
-- TOC entry 5568 (class 0 OID 0)
-- Dependencies: 220
-- Name: provinces_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.provinces_id_seq', 1, false);


--
-- TOC entry 5569 (class 0 OID 0)
-- Dependencies: 270
-- Name: purchase_order_equipment_categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.purchase_order_equipment_categories_id_seq', 1, false);


--
-- TOC entry 5570 (class 0 OID 0)
-- Dependencies: 272
-- Name: purchase_order_materials_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.purchase_order_materials_id_seq', 1, false);


--
-- TOC entry 5571 (class 0 OID 0)
-- Dependencies: 268
-- Name: purchase_orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.purchase_orders_id_seq', 1, false);


--
-- TOC entry 5572 (class 0 OID 0)
-- Dependencies: 230
-- Name: roles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.roles_id_seq', 1, false);


--
-- TOC entry 5573 (class 0 OID 0)
-- Dependencies: 240
-- Name: service_areas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.service_areas_id_seq', 1, false);


--
-- TOC entry 5574 (class 0 OID 0)
-- Dependencies: 276
-- Name: sexes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.sexes_id_seq', 1, false);


--
-- TOC entry 5575 (class 0 OID 0)
-- Dependencies: 286
-- Name: surveys_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.surveys_id_seq', 1, false);


--
-- TOC entry 5576 (class 0 OID 0)
-- Dependencies: 224
-- Name: tambons_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tambons_id_seq', 1, false);


--
-- TOC entry 5577 (class 0 OID 0)
-- Dependencies: 234
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 1, false);


--
-- TOC entry 5578 (class 0 OID 0)
-- Dependencies: 226
-- Name: villages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.villages_id_seq', 1, false);


--
-- TOC entry 5096 (class 2606 OID 16404)
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- TOC entry 5102 (class 2606 OID 16429)
-- Name: amphoes amphoes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.amphoes
    ADD CONSTRAINT amphoes_pkey PRIMARY KEY (id);


--
-- TOC entry 5195 (class 2606 OID 16737)
-- Name: assistance_request_equipment_categories assistance_request_equipment_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assistance_request_equipment_categories
    ADD CONSTRAINT assistance_request_equipment_categories_pkey PRIMARY KEY (id);


--
-- TOC entry 5200 (class 2606 OID 16753)
-- Name: assistance_request_materials assistance_request_materials_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assistance_request_materials
    ADD CONSTRAINT assistance_request_materials_pkey PRIMARY KEY (id);


--
-- TOC entry 5189 (class 2606 OID 16721)
-- Name: assistance_requests assistance_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assistance_requests
    ADD CONSTRAINT assistance_requests_pkey PRIMARY KEY (id);


--
-- TOC entry 5222 (class 2606 OID 16846)
-- Name: disability_types disability_types_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.disability_types
    ADD CONSTRAINT disability_types_pkey PRIMARY KEY (id);


--
-- TOC entry 5149 (class 2606 OID 16587)
-- Name: equipment_categories equipment_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment_categories
    ADD CONSTRAINT equipment_categories_pkey PRIMARY KEY (id);


--
-- TOC entry 5160 (class 2606 OID 16622)
-- Name: equipment_images equipment_images_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment_images
    ADD CONSTRAINT equipment_images_pkey PRIMARY KEY (id);


--
-- TOC entry 5144 (class 2606 OID 16557)
-- Name: equipment_statuses equipment_statuses_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment_statuses
    ADD CONSTRAINT equipment_statuses_pkey PRIMARY KEY (id);


--
-- TOC entry 5147 (class 2606 OID 16571)
-- Name: equipment_types equipment_types_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment_types
    ADD CONSTRAINT equipment_types_pkey PRIMARY KEY (id);


--
-- TOC entry 5157 (class 2606 OID 16606)
-- Name: equipments equipments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipments
    ADD CONSTRAINT equipments_pkey PRIMARY KEY (id);


--
-- TOC entry 5133 (class 2606 OID 16533)
-- Name: facilities facilities_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.facilities
    ADD CONSTRAINT facilities_pkey PRIMARY KEY (id);


--
-- TOC entry 5180 (class 2606 OID 16698)
-- Name: fiscal_year_equipment_category_assignments fiscal_year_equipment_category_assignments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fiscal_year_equipment_category_assignments
    ADD CONSTRAINT fiscal_year_equipment_category_assignments_pkey PRIMARY KEY (id);


--
-- TOC entry 5175 (class 2606 OID 16683)
-- Name: fiscal_year_material_assignments fiscal_year_material_assignments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fiscal_year_material_assignments
    ADD CONSTRAINT fiscal_year_material_assignments_pkey PRIMARY KEY (id);


--
-- TOC entry 5169 (class 2606 OID 16666)
-- Name: fiscal_years fiscal_years_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fiscal_years
    ADD CONSTRAINT fiscal_years_pkey PRIMARY KEY (id);


--
-- TOC entry 5231 (class 2606 OID 16873)
-- Name: households households_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.households
    ADD CONSTRAINT households_pkey PRIMARY KEY (id);


--
-- TOC entry 5167 (class 2606 OID 16652)
-- Name: material_inventories material_inventories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.material_inventories
    ADD CONSTRAINT material_inventories_pkey PRIMARY KEY (id);


--
-- TOC entry 5162 (class 2606 OID 16637)
-- Name: materials materials_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.materials
    ADD CONSTRAINT materials_pkey PRIMARY KEY (id);


--
-- TOC entry 5226 (class 2606 OID 16859)
-- Name: members members_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_pkey PRIMARY KEY (id);


--
-- TOC entry 5219 (class 2606 OID 16835)
-- Name: patient_types patient_types_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.patient_types
    ADD CONSTRAINT patient_types_pkey PRIMARY KEY (id);


--
-- TOC entry 5112 (class 2606 OID 16468)
-- Name: permissions permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.permissions
    ADD CONSTRAINT permissions_pkey PRIMARY KEY (id);


--
-- TOC entry 5129 (class 2606 OID 16520)
-- Name: positions positions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.positions
    ADD CONSTRAINT positions_pkey PRIMARY KEY (id);


--
-- TOC entry 5213 (class 2606 OID 16813)
-- Name: prefixes prefixes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.prefixes
    ADD CONSTRAINT prefixes_pkey PRIMARY KEY (id);


--
-- TOC entry 5099 (class 2606 OID 16416)
-- Name: provinces provinces_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.provinces
    ADD CONSTRAINT provinces_pkey PRIMARY KEY (id);


--
-- TOC entry 5206 (class 2606 OID 16785)
-- Name: purchase_order_equipment_categories purchase_order_equipment_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.purchase_order_equipment_categories
    ADD CONSTRAINT purchase_order_equipment_categories_pkey PRIMARY KEY (id);


--
-- TOC entry 5209 (class 2606 OID 16802)
-- Name: purchase_order_materials purchase_order_materials_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.purchase_order_materials
    ADD CONSTRAINT purchase_order_materials_pkey PRIMARY KEY (id);


--
-- TOC entry 5204 (class 2606 OID 16768)
-- Name: purchase_orders purchase_orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.purchase_orders
    ADD CONSTRAINT purchase_orders_pkey PRIMARY KEY (id);


--
-- TOC entry 5120 (class 2606 OID 16493)
-- Name: role_permissions role_permissions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_pkey PRIMARY KEY (role_id, permission_id);


--
-- TOC entry 5116 (class 2606 OID 16479)
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- TOC entry 5139 (class 2606 OID 16545)
-- Name: service_areas service_areas_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.service_areas
    ADD CONSTRAINT service_areas_pkey PRIMARY KEY (id);


--
-- TOC entry 5216 (class 2606 OID 16824)
-- Name: sexes sexes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sexes
    ADD CONSTRAINT sexes_pkey PRIMARY KEY (id);


--
-- TOC entry 5234 (class 2606 OID 16889)
-- Name: surveys surveys_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.surveys
    ADD CONSTRAINT surveys_pkey PRIMARY KEY (id);


--
-- TOC entry 5105 (class 2606 OID 16442)
-- Name: tambons tambons_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tambons
    ADD CONSTRAINT tambons_pkey PRIMARY KEY (id);


--
-- TOC entry 5118 (class 2606 OID 16486)
-- Name: user_roles user_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_pkey PRIMARY KEY (user_id, role_id);


--
-- TOC entry 5123 (class 2606 OID 16509)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- TOC entry 5108 (class 2606 OID 16455)
-- Name: villages villages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.villages
    ADD CONSTRAINT villages_pkey PRIMARY KEY (id);


--
-- TOC entry 5100 (class 1259 OID 16891)
-- Name: amphoes_code_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX amphoes_code_key ON public.amphoes USING btree (code);


--
-- TOC entry 5191 (class 1259 OID 16938)
-- Name: assistance_request_equipment_categories_assistance_request__idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assistance_request_equipment_categories_assistance_request__idx ON public.assistance_request_equipment_categories USING btree (assistance_request_id);


--
-- TOC entry 5192 (class 1259 OID 16940)
-- Name: assistance_request_equipment_categories_assistance_request__key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX assistance_request_equipment_categories_assistance_request__key ON public.assistance_request_equipment_categories USING btree (assistance_request_id, equipment_category_id);


--
-- TOC entry 5193 (class 1259 OID 16939)
-- Name: assistance_request_equipment_categories_equipment_category__idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assistance_request_equipment_categories_equipment_category__idx ON public.assistance_request_equipment_categories USING btree (equipment_category_id);


--
-- TOC entry 5196 (class 1259 OID 16941)
-- Name: assistance_request_materials_assistance_request_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assistance_request_materials_assistance_request_id_idx ON public.assistance_request_materials USING btree (assistance_request_id);


--
-- TOC entry 5197 (class 1259 OID 16943)
-- Name: assistance_request_materials_assistance_request_id_material_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX assistance_request_materials_assistance_request_id_material_key ON public.assistance_request_materials USING btree (assistance_request_id, material_id);


--
-- TOC entry 5198 (class 1259 OID 16942)
-- Name: assistance_request_materials_material_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assistance_request_materials_material_id_idx ON public.assistance_request_materials USING btree (material_id);


--
-- TOC entry 5181 (class 1259 OID 16931)
-- Name: assistance_requests_code_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assistance_requests_code_idx ON public.assistance_requests USING btree (code);


--
-- TOC entry 5182 (class 1259 OID 16930)
-- Name: assistance_requests_code_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX assistance_requests_code_key ON public.assistance_requests USING btree (code);


--
-- TOC entry 5183 (class 1259 OID 16937)
-- Name: assistance_requests_created_at_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assistance_requests_created_at_idx ON public.assistance_requests USING btree (created_at);


--
-- TOC entry 5184 (class 1259 OID 16932)
-- Name: assistance_requests_facility_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assistance_requests_facility_id_idx ON public.assistance_requests USING btree (facility_id);


--
-- TOC entry 5185 (class 1259 OID 16935)
-- Name: assistance_requests_facility_staff_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assistance_requests_facility_staff_id_idx ON public.assistance_requests USING btree (facility_staff_id);


--
-- TOC entry 5186 (class 1259 OID 16933)
-- Name: assistance_requests_fiscal_year_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assistance_requests_fiscal_year_id_idx ON public.assistance_requests USING btree (fiscal_year_id);


--
-- TOC entry 5187 (class 1259 OID 16934)
-- Name: assistance_requests_patient_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assistance_requests_patient_id_idx ON public.assistance_requests USING btree (patient_id);


--
-- TOC entry 5190 (class 1259 OID 16936)
-- Name: assistance_requests_request_date_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX assistance_requests_request_date_idx ON public.assistance_requests USING btree (request_date);


--
-- TOC entry 5220 (class 1259 OID 16951)
-- Name: disability_types_name_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX disability_types_name_key ON public.disability_types USING btree (name);


--
-- TOC entry 5150 (class 1259 OID 16913)
-- Name: equipment_categories_type_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX equipment_categories_type_id_idx ON public.equipment_categories USING btree (type_id);


--
-- TOC entry 5142 (class 1259 OID 16911)
-- Name: equipment_statuses_name_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX equipment_statuses_name_key ON public.equipment_statuses USING btree (name);


--
-- TOC entry 5145 (class 1259 OID 16912)
-- Name: equipment_types_name_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX equipment_types_name_key ON public.equipment_types USING btree (name);


--
-- TOC entry 5151 (class 1259 OID 16917)
-- Name: equipments_category_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX equipments_category_id_idx ON public.equipments USING btree (category_id);


--
-- TOC entry 5152 (class 1259 OID 16919)
-- Name: equipments_code_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX equipments_code_idx ON public.equipments USING btree (code);


--
-- TOC entry 5153 (class 1259 OID 16914)
-- Name: equipments_code_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX equipments_code_key ON public.equipments USING btree (code);


--
-- TOC entry 5154 (class 1259 OID 16916)
-- Name: equipments_equipment_type_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX equipments_equipment_type_id_idx ON public.equipments USING btree (equipment_type_id);


--
-- TOC entry 5155 (class 1259 OID 16915)
-- Name: equipments_facility_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX equipments_facility_id_idx ON public.equipments USING btree (facility_id);


--
-- TOC entry 5158 (class 1259 OID 16918)
-- Name: equipments_status_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX equipments_status_id_idx ON public.equipments USING btree (status_id);


--
-- TOC entry 5130 (class 1259 OID 16905)
-- Name: facilities_amphoe_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX facilities_amphoe_id_idx ON public.facilities USING btree (amphoe_id);


--
-- TOC entry 5131 (class 1259 OID 16903)
-- Name: facilities_code_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX facilities_code_key ON public.facilities USING btree (code);


--
-- TOC entry 5134 (class 1259 OID 16904)
-- Name: facilities_province_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX facilities_province_id_idx ON public.facilities USING btree (province_id);


--
-- TOC entry 5135 (class 1259 OID 16906)
-- Name: facilities_tambon_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX facilities_tambon_id_idx ON public.facilities USING btree (tambon_id);


--
-- TOC entry 5176 (class 1259 OID 16928)
-- Name: fiscal_year_equipment_category_assignments_equipment_catego_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX fiscal_year_equipment_category_assignments_equipment_catego_idx ON public.fiscal_year_equipment_category_assignments USING btree (equipment_category_id);


--
-- TOC entry 5177 (class 1259 OID 16929)
-- Name: fiscal_year_equipment_category_assignments_fiscal_year_id_e_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX fiscal_year_equipment_category_assignments_fiscal_year_id_e_key ON public.fiscal_year_equipment_category_assignments USING btree (fiscal_year_id, equipment_category_id);


--
-- TOC entry 5178 (class 1259 OID 16927)
-- Name: fiscal_year_equipment_category_assignments_fiscal_year_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX fiscal_year_equipment_category_assignments_fiscal_year_id_idx ON public.fiscal_year_equipment_category_assignments USING btree (fiscal_year_id);


--
-- TOC entry 5171 (class 1259 OID 16924)
-- Name: fiscal_year_material_assignments_fiscal_year_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX fiscal_year_material_assignments_fiscal_year_id_idx ON public.fiscal_year_material_assignments USING btree (fiscal_year_id);


--
-- TOC entry 5172 (class 1259 OID 16926)
-- Name: fiscal_year_material_assignments_fiscal_year_id_material_id_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX fiscal_year_material_assignments_fiscal_year_id_material_id_key ON public.fiscal_year_material_assignments USING btree (fiscal_year_id, material_id);


--
-- TOC entry 5173 (class 1259 OID 16925)
-- Name: fiscal_year_material_assignments_material_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX fiscal_year_material_assignments_material_id_idx ON public.fiscal_year_material_assignments USING btree (material_id);


--
-- TOC entry 5170 (class 1259 OID 16923)
-- Name: fiscal_years_year_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX fiscal_years_year_key ON public.fiscal_years USING btree (year);


--
-- TOC entry 5229 (class 1259 OID 16956)
-- Name: households_household_code_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX households_household_code_key ON public.households USING btree (household_code);


--
-- TOC entry 5163 (class 1259 OID 16921)
-- Name: material_inventories_facility_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX material_inventories_facility_id_idx ON public.material_inventories USING btree (facility_id);


--
-- TOC entry 5164 (class 1259 OID 16922)
-- Name: material_inventories_material_id_facility_id_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX material_inventories_material_id_facility_id_key ON public.material_inventories USING btree (material_id, facility_id);


--
-- TOC entry 5165 (class 1259 OID 16920)
-- Name: material_inventories_material_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX material_inventories_material_id_idx ON public.material_inventories USING btree (material_id);


--
-- TOC entry 5223 (class 1259 OID 16954)
-- Name: members_amphoe_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX members_amphoe_id_idx ON public.members USING btree (amphoe_id);


--
-- TOC entry 5224 (class 1259 OID 16952)
-- Name: members_citizen_id_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX members_citizen_id_key ON public.members USING btree (citizen_id);


--
-- TOC entry 5227 (class 1259 OID 16953)
-- Name: members_province_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX members_province_id_idx ON public.members USING btree (province_id);


--
-- TOC entry 5228 (class 1259 OID 16955)
-- Name: members_tambon_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX members_tambon_id_idx ON public.members USING btree (tambon_id);


--
-- TOC entry 5217 (class 1259 OID 16950)
-- Name: patient_types_name_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX patient_types_name_key ON public.patient_types USING btree (name);


--
-- TOC entry 5109 (class 1259 OID 16895)
-- Name: permissions_name_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX permissions_name_idx ON public.permissions USING btree (name);


--
-- TOC entry 5110 (class 1259 OID 16894)
-- Name: permissions_name_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX permissions_name_key ON public.permissions USING btree (name);


--
-- TOC entry 5127 (class 1259 OID 16902)
-- Name: positions_name_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX positions_name_key ON public.positions USING btree (name);


--
-- TOC entry 5211 (class 1259 OID 16948)
-- Name: prefixes_name_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX prefixes_name_key ON public.prefixes USING btree (name);


--
-- TOC entry 5097 (class 1259 OID 16890)
-- Name: provinces_code_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX provinces_code_key ON public.provinces USING btree (code);


--
-- TOC entry 5207 (class 1259 OID 16946)
-- Name: purchase_order_equipment_categories_purchase_order_id_equip_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX purchase_order_equipment_categories_purchase_order_id_equip_key ON public.purchase_order_equipment_categories USING btree (purchase_order_id, equipment_category_id);


--
-- TOC entry 5210 (class 1259 OID 16947)
-- Name: purchase_order_materials_purchase_order_id_material_id_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX purchase_order_materials_purchase_order_id_material_id_key ON public.purchase_order_materials USING btree (purchase_order_id, material_id);


--
-- TOC entry 5201 (class 1259 OID 16945)
-- Name: purchase_orders_order_number_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX purchase_orders_order_number_idx ON public.purchase_orders USING btree (order_number);


--
-- TOC entry 5202 (class 1259 OID 16944)
-- Name: purchase_orders_order_number_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX purchase_orders_order_number_key ON public.purchase_orders USING btree (order_number);


--
-- TOC entry 5113 (class 1259 OID 16897)
-- Name: roles_name_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX roles_name_idx ON public.roles USING btree (name);


--
-- TOC entry 5114 (class 1259 OID 16896)
-- Name: roles_name_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX roles_name_key ON public.roles USING btree (name);


--
-- TOC entry 5136 (class 1259 OID 16907)
-- Name: service_areas_facility_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX service_areas_facility_id_idx ON public.service_areas USING btree (facility_id);


--
-- TOC entry 5137 (class 1259 OID 16910)
-- Name: service_areas_facility_id_tambon_id_village_id_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX service_areas_facility_id_tambon_id_village_id_key ON public.service_areas USING btree (facility_id, tambon_id, village_id);


--
-- TOC entry 5140 (class 1259 OID 16908)
-- Name: service_areas_tambon_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX service_areas_tambon_id_idx ON public.service_areas USING btree (tambon_id);


--
-- TOC entry 5141 (class 1259 OID 16909)
-- Name: service_areas_village_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX service_areas_village_id_idx ON public.service_areas USING btree (village_id);


--
-- TOC entry 5214 (class 1259 OID 16949)
-- Name: sexes_name_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX sexes_name_key ON public.sexes USING btree (name);


--
-- TOC entry 5232 (class 1259 OID 16958)
-- Name: surveys_member_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX surveys_member_id_idx ON public.surveys USING btree (member_id);


--
-- TOC entry 5235 (class 1259 OID 16957)
-- Name: surveys_survey_year_survey_round_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX surveys_survey_year_survey_round_idx ON public.surveys USING btree (survey_year, survey_round);


--
-- TOC entry 5103 (class 1259 OID 16892)
-- Name: tambons_code_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX tambons_code_key ON public.tambons USING btree (code);


--
-- TOC entry 5121 (class 1259 OID 16901)
-- Name: users_facility_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX users_facility_id_idx ON public.users USING btree (facility_id);


--
-- TOC entry 5124 (class 1259 OID 16900)
-- Name: users_position_id_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX users_position_id_idx ON public.users USING btree (position_id);


--
-- TOC entry 5125 (class 1259 OID 16899)
-- Name: users_username_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX users_username_idx ON public.users USING btree (username);


--
-- TOC entry 5126 (class 1259 OID 16898)
-- Name: users_username_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX users_username_key ON public.users USING btree (username);


--
-- TOC entry 5106 (class 1259 OID 16893)
-- Name: villages_code_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX villages_code_key ON public.villages USING btree (code);


--
-- TOC entry 5236 (class 2606 OID 16959)
-- Name: amphoes amphoes_province_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.amphoes
    ADD CONSTRAINT amphoes_province_id_fkey FOREIGN KEY (province_id) REFERENCES public.provinces(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5268 (class 2606 OID 17119)
-- Name: assistance_request_equipment_categories assistance_request_equipment_categories_assistance_request_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assistance_request_equipment_categories
    ADD CONSTRAINT assistance_request_equipment_categories_assistance_request_fkey FOREIGN KEY (assistance_request_id) REFERENCES public.assistance_requests(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5269 (class 2606 OID 17124)
-- Name: assistance_request_equipment_categories assistance_request_equipment_categories_equipment_category_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assistance_request_equipment_categories
    ADD CONSTRAINT assistance_request_equipment_categories_equipment_category_fkey FOREIGN KEY (equipment_category_id) REFERENCES public.equipment_categories(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5270 (class 2606 OID 17129)
-- Name: assistance_request_materials assistance_request_materials_assistance_request_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assistance_request_materials
    ADD CONSTRAINT assistance_request_materials_assistance_request_id_fkey FOREIGN KEY (assistance_request_id) REFERENCES public.assistance_requests(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5271 (class 2606 OID 17134)
-- Name: assistance_request_materials assistance_request_materials_material_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assistance_request_materials
    ADD CONSTRAINT assistance_request_materials_material_id_fkey FOREIGN KEY (material_id) REFERENCES public.materials(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5264 (class 2606 OID 17099)
-- Name: assistance_requests assistance_requests_facility_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assistance_requests
    ADD CONSTRAINT assistance_requests_facility_id_fkey FOREIGN KEY (facility_id) REFERENCES public.facilities(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5265 (class 2606 OID 17114)
-- Name: assistance_requests assistance_requests_facility_staff_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assistance_requests
    ADD CONSTRAINT assistance_requests_facility_staff_id_fkey FOREIGN KEY (facility_staff_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5266 (class 2606 OID 17104)
-- Name: assistance_requests assistance_requests_fiscal_year_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assistance_requests
    ADD CONSTRAINT assistance_requests_fiscal_year_id_fkey FOREIGN KEY (fiscal_year_id) REFERENCES public.fiscal_years(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5267 (class 2606 OID 17109)
-- Name: assistance_requests assistance_requests_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.assistance_requests
    ADD CONSTRAINT assistance_requests_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.members(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5252 (class 2606 OID 17039)
-- Name: equipment_categories equipment_categories_type_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment_categories
    ADD CONSTRAINT equipment_categories_type_id_fkey FOREIGN KEY (type_id) REFERENCES public.equipment_types(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5257 (class 2606 OID 17064)
-- Name: equipment_images equipment_images_equipment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipment_images
    ADD CONSTRAINT equipment_images_equipment_id_fkey FOREIGN KEY (equipment_id) REFERENCES public.equipments(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5253 (class 2606 OID 17049)
-- Name: equipments equipments_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipments
    ADD CONSTRAINT equipments_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.equipment_categories(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5254 (class 2606 OID 17044)
-- Name: equipments equipments_equipment_type_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipments
    ADD CONSTRAINT equipments_equipment_type_id_fkey FOREIGN KEY (equipment_type_id) REFERENCES public.equipment_types(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5255 (class 2606 OID 17059)
-- Name: equipments equipments_facility_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipments
    ADD CONSTRAINT equipments_facility_id_fkey FOREIGN KEY (facility_id) REFERENCES public.facilities(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 5256 (class 2606 OID 17054)
-- Name: equipments equipments_status_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.equipments
    ADD CONSTRAINT equipments_status_id_fkey FOREIGN KEY (status_id) REFERENCES public.equipment_statuses(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5246 (class 2606 OID 17014)
-- Name: facilities facilities_amphoe_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.facilities
    ADD CONSTRAINT facilities_amphoe_id_fkey FOREIGN KEY (amphoe_id) REFERENCES public.amphoes(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5247 (class 2606 OID 17009)
-- Name: facilities facilities_province_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.facilities
    ADD CONSTRAINT facilities_province_id_fkey FOREIGN KEY (province_id) REFERENCES public.provinces(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5248 (class 2606 OID 17019)
-- Name: facilities facilities_tambon_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.facilities
    ADD CONSTRAINT facilities_tambon_id_fkey FOREIGN KEY (tambon_id) REFERENCES public.tambons(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 5262 (class 2606 OID 17094)
-- Name: fiscal_year_equipment_category_assignments fiscal_year_equipment_category_assignments_equipment_categ_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fiscal_year_equipment_category_assignments
    ADD CONSTRAINT fiscal_year_equipment_category_assignments_equipment_categ_fkey FOREIGN KEY (equipment_category_id) REFERENCES public.equipment_categories(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5263 (class 2606 OID 17089)
-- Name: fiscal_year_equipment_category_assignments fiscal_year_equipment_category_assignments_fiscal_year_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fiscal_year_equipment_category_assignments
    ADD CONSTRAINT fiscal_year_equipment_category_assignments_fiscal_year_id_fkey FOREIGN KEY (fiscal_year_id) REFERENCES public.fiscal_years(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5260 (class 2606 OID 17079)
-- Name: fiscal_year_material_assignments fiscal_year_material_assignments_fiscal_year_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fiscal_year_material_assignments
    ADD CONSTRAINT fiscal_year_material_assignments_fiscal_year_id_fkey FOREIGN KEY (fiscal_year_id) REFERENCES public.fiscal_years(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5261 (class 2606 OID 17084)
-- Name: fiscal_year_material_assignments fiscal_year_material_assignments_material_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.fiscal_year_material_assignments
    ADD CONSTRAINT fiscal_year_material_assignments_material_id_fkey FOREIGN KEY (material_id) REFERENCES public.materials(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5285 (class 2606 OID 17209)
-- Name: households households_amphoe_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.households
    ADD CONSTRAINT households_amphoe_id_fkey FOREIGN KEY (amphoe_id) REFERENCES public.amphoes(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 5286 (class 2606 OID 17204)
-- Name: households households_province_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.households
    ADD CONSTRAINT households_province_id_fkey FOREIGN KEY (province_id) REFERENCES public.provinces(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 5287 (class 2606 OID 17214)
-- Name: households households_tambon_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.households
    ADD CONSTRAINT households_tambon_id_fkey FOREIGN KEY (tambon_id) REFERENCES public.tambons(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 5288 (class 2606 OID 17219)
-- Name: households households_village_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.households
    ADD CONSTRAINT households_village_id_fkey FOREIGN KEY (village_id) REFERENCES public.villages(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 5258 (class 2606 OID 17074)
-- Name: material_inventories material_inventories_facility_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.material_inventories
    ADD CONSTRAINT material_inventories_facility_id_fkey FOREIGN KEY (facility_id) REFERENCES public.facilities(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5259 (class 2606 OID 17069)
-- Name: material_inventories material_inventories_material_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.material_inventories
    ADD CONSTRAINT material_inventories_material_id_fkey FOREIGN KEY (material_id) REFERENCES public.materials(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5278 (class 2606 OID 17184)
-- Name: members members_amphoe_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_amphoe_id_fkey FOREIGN KEY (amphoe_id) REFERENCES public.amphoes(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5279 (class 2606 OID 17199)
-- Name: members members_household_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_household_id_fkey FOREIGN KEY (household_id) REFERENCES public.households(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 5280 (class 2606 OID 17169)
-- Name: members members_prefix_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_prefix_id_fkey FOREIGN KEY (prefix_id) REFERENCES public.prefixes(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5281 (class 2606 OID 17179)
-- Name: members members_province_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_province_id_fkey FOREIGN KEY (province_id) REFERENCES public.provinces(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5282 (class 2606 OID 17174)
-- Name: members members_sex_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_sex_id_fkey FOREIGN KEY (sex_id) REFERENCES public.sexes(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 5283 (class 2606 OID 17189)
-- Name: members members_tambon_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_tambon_id_fkey FOREIGN KEY (tambon_id) REFERENCES public.tambons(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5284 (class 2606 OID 17194)
-- Name: members members_village_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_village_id_fkey FOREIGN KEY (village_id) REFERENCES public.villages(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5272 (class 2606 OID 17144)
-- Name: purchase_order_equipment_categories purchase_order_equipment_categories_equipment_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.purchase_order_equipment_categories
    ADD CONSTRAINT purchase_order_equipment_categories_equipment_category_id_fkey FOREIGN KEY (equipment_category_id) REFERENCES public.equipment_categories(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5273 (class 2606 OID 17149)
-- Name: purchase_order_equipment_categories purchase_order_equipment_categories_facility_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.purchase_order_equipment_categories
    ADD CONSTRAINT purchase_order_equipment_categories_facility_id_fkey FOREIGN KEY (facility_id) REFERENCES public.facilities(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5274 (class 2606 OID 17139)
-- Name: purchase_order_equipment_categories purchase_order_equipment_categories_purchase_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.purchase_order_equipment_categories
    ADD CONSTRAINT purchase_order_equipment_categories_purchase_order_id_fkey FOREIGN KEY (purchase_order_id) REFERENCES public.purchase_orders(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5275 (class 2606 OID 17164)
-- Name: purchase_order_materials purchase_order_materials_facility_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.purchase_order_materials
    ADD CONSTRAINT purchase_order_materials_facility_id_fkey FOREIGN KEY (facility_id) REFERENCES public.facilities(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5276 (class 2606 OID 17159)
-- Name: purchase_order_materials purchase_order_materials_material_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.purchase_order_materials
    ADD CONSTRAINT purchase_order_materials_material_id_fkey FOREIGN KEY (material_id) REFERENCES public.materials(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5277 (class 2606 OID 17154)
-- Name: purchase_order_materials purchase_order_materials_purchase_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.purchase_order_materials
    ADD CONSTRAINT purchase_order_materials_purchase_order_id_fkey FOREIGN KEY (purchase_order_id) REFERENCES public.purchase_orders(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5241 (class 2606 OID 16989)
-- Name: role_permissions role_permissions_permission_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_permission_id_fkey FOREIGN KEY (permission_id) REFERENCES public.permissions(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5242 (class 2606 OID 16984)
-- Name: role_permissions role_permissions_role_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_permissions
    ADD CONSTRAINT role_permissions_role_id_fkey FOREIGN KEY (role_id) REFERENCES public.roles(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5249 (class 2606 OID 17024)
-- Name: service_areas service_areas_facility_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.service_areas
    ADD CONSTRAINT service_areas_facility_id_fkey FOREIGN KEY (facility_id) REFERENCES public.facilities(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5250 (class 2606 OID 17029)
-- Name: service_areas service_areas_tambon_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.service_areas
    ADD CONSTRAINT service_areas_tambon_id_fkey FOREIGN KEY (tambon_id) REFERENCES public.tambons(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5251 (class 2606 OID 17034)
-- Name: service_areas service_areas_village_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.service_areas
    ADD CONSTRAINT service_areas_village_id_fkey FOREIGN KEY (village_id) REFERENCES public.villages(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5289 (class 2606 OID 17234)
-- Name: surveys surveys_disability_type_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.surveys
    ADD CONSTRAINT surveys_disability_type_id_fkey FOREIGN KEY (disability_type_id) REFERENCES public.disability_types(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5290 (class 2606 OID 17224)
-- Name: surveys surveys_member_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.surveys
    ADD CONSTRAINT surveys_member_id_fkey FOREIGN KEY (member_id) REFERENCES public.members(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5291 (class 2606 OID 17229)
-- Name: surveys surveys_patient_type_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.surveys
    ADD CONSTRAINT surveys_patient_type_id_fkey FOREIGN KEY (patient_type_id) REFERENCES public.patient_types(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5237 (class 2606 OID 16964)
-- Name: tambons tambons_amphoe_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tambons
    ADD CONSTRAINT tambons_amphoe_id_fkey FOREIGN KEY (amphoe_id) REFERENCES public.amphoes(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- TOC entry 5239 (class 2606 OID 16979)
-- Name: user_roles user_roles_role_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_role_id_fkey FOREIGN KEY (role_id) REFERENCES public.roles(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5240 (class 2606 OID 16974)
-- Name: user_roles user_roles_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_roles
    ADD CONSTRAINT user_roles_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- TOC entry 5243 (class 2606 OID 17004)
-- Name: users users_facility_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_facility_id_fkey FOREIGN KEY (facility_id) REFERENCES public.facilities(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 5244 (class 2606 OID 16999)
-- Name: users users_position_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_position_id_fkey FOREIGN KEY (position_id) REFERENCES public.positions(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 5245 (class 2606 OID 16994)
-- Name: users users_prefix_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_prefix_id_fkey FOREIGN KEY (prefix_id) REFERENCES public.prefixes(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- TOC entry 5238 (class 2606 OID 16969)
-- Name: villages villages_tambon_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.villages
    ADD CONSTRAINT villages_tambon_id_fkey FOREIGN KEY (tambon_id) REFERENCES public.tambons(id) ON UPDATE CASCADE ON DELETE SET NULL;


-- Completed on 2026-02-03 23:31:10

--
-- PostgreSQL database dump complete
--

\unrestrict HSnk2jjs6YMdpDsnDQU3lYL4GG5dWrvLldzLaKtlvoNgXwRc4M12LMMAMg5Be2T

