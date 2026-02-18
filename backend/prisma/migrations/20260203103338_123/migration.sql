-- CreateTable
CREATE TABLE "provinces" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "provinces_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "amphoes" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "province_id" INTEGER NOT NULL,

    CONSTRAINT "amphoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tambons" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "amphoe_id" INTEGER NOT NULL,

    CONSTRAINT "tambons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "villages" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "moo" INTEGER NOT NULL,
    "tambon_id" INTEGER,

    CONSTRAINT "villages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permissions" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roles" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_roles" (
    "user_id" INTEGER NOT NULL,
    "role_id" INTEGER NOT NULL,

    CONSTRAINT "user_roles_pkey" PRIMARY KEY ("user_id","role_id")
);

-- CreateTable
CREATE TABLE "role_permissions" (
    "role_id" INTEGER NOT NULL,
    "permission_id" INTEGER NOT NULL,

    CONSTRAINT "role_permissions_pkey" PRIMARY KEY ("role_id","permission_id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "fname" TEXT NOT NULL,
    "lname" TEXT NOT NULL,
    "phone" TEXT,
    "email" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "prefix_id" INTEGER,
    "position_id" INTEGER,
    "facility_id" INTEGER,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "positions" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "positions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "facilities" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT,
    "province_id" INTEGER NOT NULL,
    "amphoe_id" INTEGER NOT NULL,
    "tambon_id" INTEGER,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,

    CONSTRAINT "facilities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "service_areas" (
    "id" SERIAL NOT NULL,
    "facility_id" INTEGER NOT NULL,
    "tambon_id" INTEGER,
    "village_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "service_areas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "equipment_statuses" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "label" TEXT NOT NULL,

    CONSTRAINT "equipment_statuses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "equipment_types" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "equipment_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "equipment_categories" (
    "id" SERIAL NOT NULL,
    "code" TEXT,
    "name" TEXT NOT NULL,
    "unit" TEXT NOT NULL,
    "type_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "equipment_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "equipments" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "order" TEXT NOT NULL,
    "fiscal_year" TEXT NOT NULL,
    "equipment_type_id" INTEGER NOT NULL,
    "category_id" INTEGER NOT NULL,
    "status_id" INTEGER NOT NULL,
    "facility_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "equipments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "equipment_images" (
    "id" SERIAL NOT NULL,
    "url" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "equipment_id" INTEGER NOT NULL,

    CONSTRAINT "equipment_images_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "materials" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "unit" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "materials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "material_inventories" (
    "id" SERIAL NOT NULL,
    "material_id" INTEGER NOT NULL,
    "facility_id" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "material_inventories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fiscal_years" (
    "id" SERIAL NOT NULL,
    "year" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fiscal_years_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fiscal_year_material_assignments" (
    "id" SERIAL NOT NULL,
    "fiscal_year_id" INTEGER NOT NULL,
    "material_id" INTEGER NOT NULL,
    "price" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "assigned_quantity" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fiscal_year_material_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fiscal_year_equipment_category_assignments" (
    "id" SERIAL NOT NULL,
    "fiscal_year_id" INTEGER NOT NULL,
    "equipment_category_id" INTEGER NOT NULL,
    "price" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fiscal_year_equipment_category_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assistance_requests" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "running_number" TEXT NOT NULL DEFAULT '000',
    "request_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fiscal_year_snapshot" TEXT NOT NULL,
    "facility_id" INTEGER NOT NULL,
    "fiscal_year_id" INTEGER NOT NULL,
    "patient_id" INTEGER NOT NULL,
    "facility_staff_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "assistance_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assistance_request_equipment_categories" (
    "id" SERIAL NOT NULL,
    "quantity" INTEGER NOT NULL,
    "assistance_request_id" INTEGER NOT NULL,
    "equipment_category_id" INTEGER NOT NULL,
    "price" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "assistance_request_equipment_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assistance_request_materials" (
    "id" SERIAL NOT NULL,
    "quantity" INTEGER NOT NULL,
    "assistance_request_id" INTEGER NOT NULL,
    "material_id" INTEGER NOT NULL,
    "price" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "assistance_request_materials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchase_orders" (
    "id" SERIAL NOT NULL,
    "order_number" TEXT NOT NULL,
    "fiscal_year_snapshot" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "purchase_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchase_order_equipment_categories" (
    "id" SERIAL NOT NULL,
    "quantity" INTEGER NOT NULL,
    "purchase_order_id" INTEGER NOT NULL,
    "equipment_category_id" INTEGER NOT NULL,
    "facility_id" INTEGER NOT NULL,
    "price" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "purchase_order_equipment_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchase_order_materials" (
    "id" SERIAL NOT NULL,
    "quantity" INTEGER NOT NULL,
    "purchase_order_id" INTEGER NOT NULL,
    "material_id" INTEGER NOT NULL,
    "facility_id" INTEGER NOT NULL,
    "price" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "purchase_order_materials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "prefixes" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "prefixes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sexes" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "sexes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patient_types" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "patient_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "disability_types" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "disability_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "members" (
    "id" SERIAL NOT NULL,
    "prefix_id" INTEGER,
    "first_name" TEXT,
    "last_name" TEXT,
    "citizen_id" VARCHAR(13),
    "phone" TEXT,
    "birth_date" TIMESTAMP(3),
    "moo" TEXT,
    "alley" TEXT,
    "road" TEXT,
    "sex_id" INTEGER,
    "province_id" INTEGER,
    "amphoe_id" INTEGER,
    "tambon_id" INTEGER,
    "village_id" INTEGER,
    "data_source" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "household_id" INTEGER,

    CONSTRAINT "members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "households" (
    "id" SERIAL NOT NULL,
    "household_code" TEXT NOT NULL,
    "house_no" TEXT,
    "moo" TEXT,
    "photo_url" TEXT,
    "alley" TEXT,
    "road" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "province_id" INTEGER,
    "amphoe_id" INTEGER,
    "tambon_id" INTEGER,
    "village_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "households_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "surveys" (
    "id" SERIAL NOT NULL,
    "survey_year" TEXT NOT NULL,
    "survey_round" INTEGER NOT NULL,
    "survey_date" TIMESTAMP(3),
    "member_id" INTEGER NOT NULL,
    "patient_type_id" INTEGER,
    "disability_type_id" INTEGER,
    "congenital_disease" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "surveys_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "provinces_code_key" ON "provinces"("code");

-- CreateIndex
CREATE UNIQUE INDEX "amphoes_code_key" ON "amphoes"("code");

-- CreateIndex
CREATE UNIQUE INDEX "tambons_code_key" ON "tambons"("code");

-- CreateIndex
CREATE UNIQUE INDEX "villages_code_key" ON "villages"("code");

-- CreateIndex
CREATE UNIQUE INDEX "permissions_name_key" ON "permissions"("name");

-- CreateIndex
CREATE INDEX "permissions_name_idx" ON "permissions"("name");

-- CreateIndex
CREATE UNIQUE INDEX "roles_name_key" ON "roles"("name");

-- CreateIndex
CREATE INDEX "roles_name_idx" ON "roles"("name");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE INDEX "users_username_idx" ON "users"("username");

-- CreateIndex
CREATE INDEX "users_position_id_idx" ON "users"("position_id");

-- CreateIndex
CREATE INDEX "users_facility_id_idx" ON "users"("facility_id");

-- CreateIndex
CREATE UNIQUE INDEX "positions_name_key" ON "positions"("name");

-- CreateIndex
CREATE UNIQUE INDEX "facilities_code_key" ON "facilities"("code");

-- CreateIndex
CREATE INDEX "facilities_province_id_idx" ON "facilities"("province_id");

-- CreateIndex
CREATE INDEX "facilities_amphoe_id_idx" ON "facilities"("amphoe_id");

-- CreateIndex
CREATE INDEX "facilities_tambon_id_idx" ON "facilities"("tambon_id");

-- CreateIndex
CREATE INDEX "service_areas_facility_id_idx" ON "service_areas"("facility_id");

-- CreateIndex
CREATE INDEX "service_areas_tambon_id_idx" ON "service_areas"("tambon_id");

-- CreateIndex
CREATE INDEX "service_areas_village_id_idx" ON "service_areas"("village_id");

-- CreateIndex
CREATE UNIQUE INDEX "service_areas_facility_id_tambon_id_village_id_key" ON "service_areas"("facility_id", "tambon_id", "village_id");

-- CreateIndex
CREATE UNIQUE INDEX "equipment_statuses_name_key" ON "equipment_statuses"("name");

-- CreateIndex
CREATE UNIQUE INDEX "equipment_types_name_key" ON "equipment_types"("name");

-- CreateIndex
CREATE INDEX "equipment_categories_type_id_idx" ON "equipment_categories"("type_id");

-- CreateIndex
CREATE UNIQUE INDEX "equipments_code_key" ON "equipments"("code");

-- CreateIndex
CREATE INDEX "equipments_facility_id_idx" ON "equipments"("facility_id");

-- CreateIndex
CREATE INDEX "equipments_equipment_type_id_idx" ON "equipments"("equipment_type_id");

-- CreateIndex
CREATE INDEX "equipments_category_id_idx" ON "equipments"("category_id");

-- CreateIndex
CREATE INDEX "equipments_status_id_idx" ON "equipments"("status_id");

-- CreateIndex
CREATE INDEX "equipments_code_idx" ON "equipments"("code");

-- CreateIndex
CREATE INDEX "material_inventories_material_id_idx" ON "material_inventories"("material_id");

-- CreateIndex
CREATE INDEX "material_inventories_facility_id_idx" ON "material_inventories"("facility_id");

-- CreateIndex
CREATE UNIQUE INDEX "material_inventories_material_id_facility_id_key" ON "material_inventories"("material_id", "facility_id");

-- CreateIndex
CREATE UNIQUE INDEX "fiscal_years_year_key" ON "fiscal_years"("year");

-- CreateIndex
CREATE INDEX "fiscal_year_material_assignments_fiscal_year_id_idx" ON "fiscal_year_material_assignments"("fiscal_year_id");

-- CreateIndex
CREATE INDEX "fiscal_year_material_assignments_material_id_idx" ON "fiscal_year_material_assignments"("material_id");

-- CreateIndex
CREATE UNIQUE INDEX "fiscal_year_material_assignments_fiscal_year_id_material_id_key" ON "fiscal_year_material_assignments"("fiscal_year_id", "material_id");

-- CreateIndex
CREATE INDEX "fiscal_year_equipment_category_assignments_fiscal_year_id_idx" ON "fiscal_year_equipment_category_assignments"("fiscal_year_id");

-- CreateIndex
CREATE INDEX "fiscal_year_equipment_category_assignments_equipment_catego_idx" ON "fiscal_year_equipment_category_assignments"("equipment_category_id");

-- CreateIndex
CREATE UNIQUE INDEX "fiscal_year_equipment_category_assignments_fiscal_year_id_e_key" ON "fiscal_year_equipment_category_assignments"("fiscal_year_id", "equipment_category_id");

-- CreateIndex
CREATE UNIQUE INDEX "assistance_requests_code_key" ON "assistance_requests"("code");

-- CreateIndex
CREATE INDEX "assistance_requests_code_idx" ON "assistance_requests"("code");

-- CreateIndex
CREATE INDEX "assistance_requests_facility_id_idx" ON "assistance_requests"("facility_id");

-- CreateIndex
CREATE INDEX "assistance_requests_fiscal_year_id_idx" ON "assistance_requests"("fiscal_year_id");

-- CreateIndex
CREATE INDEX "assistance_requests_patient_id_idx" ON "assistance_requests"("patient_id");

-- CreateIndex
CREATE INDEX "assistance_requests_facility_staff_id_idx" ON "assistance_requests"("facility_staff_id");

-- CreateIndex
CREATE INDEX "assistance_requests_request_date_idx" ON "assistance_requests"("request_date");

-- CreateIndex
CREATE INDEX "assistance_requests_created_at_idx" ON "assistance_requests"("created_at");

-- CreateIndex
CREATE INDEX "assistance_request_equipment_categories_assistance_request__idx" ON "assistance_request_equipment_categories"("assistance_request_id");

-- CreateIndex
CREATE INDEX "assistance_request_equipment_categories_equipment_category__idx" ON "assistance_request_equipment_categories"("equipment_category_id");

-- CreateIndex
CREATE UNIQUE INDEX "assistance_request_equipment_categories_assistance_request__key" ON "assistance_request_equipment_categories"("assistance_request_id", "equipment_category_id");

-- CreateIndex
CREATE INDEX "assistance_request_materials_assistance_request_id_idx" ON "assistance_request_materials"("assistance_request_id");

-- CreateIndex
CREATE INDEX "assistance_request_materials_material_id_idx" ON "assistance_request_materials"("material_id");

-- CreateIndex
CREATE UNIQUE INDEX "assistance_request_materials_assistance_request_id_material_key" ON "assistance_request_materials"("assistance_request_id", "material_id");

-- CreateIndex
CREATE UNIQUE INDEX "purchase_orders_order_number_key" ON "purchase_orders"("order_number");

-- CreateIndex
CREATE INDEX "purchase_orders_order_number_idx" ON "purchase_orders"("order_number");

-- CreateIndex
CREATE UNIQUE INDEX "purchase_order_equipment_categories_purchase_order_id_equip_key" ON "purchase_order_equipment_categories"("purchase_order_id", "equipment_category_id");

-- CreateIndex
CREATE UNIQUE INDEX "purchase_order_materials_purchase_order_id_material_id_key" ON "purchase_order_materials"("purchase_order_id", "material_id");

-- CreateIndex
CREATE UNIQUE INDEX "prefixes_name_key" ON "prefixes"("name");

-- CreateIndex
CREATE UNIQUE INDEX "sexes_name_key" ON "sexes"("name");

-- CreateIndex
CREATE UNIQUE INDEX "patient_types_name_key" ON "patient_types"("name");

-- CreateIndex
CREATE UNIQUE INDEX "disability_types_name_key" ON "disability_types"("name");

-- CreateIndex
CREATE UNIQUE INDEX "members_citizen_id_key" ON "members"("citizen_id");

-- CreateIndex
CREATE INDEX "members_province_id_idx" ON "members"("province_id");

-- CreateIndex
CREATE INDEX "members_amphoe_id_idx" ON "members"("amphoe_id");

-- CreateIndex
CREATE INDEX "members_tambon_id_idx" ON "members"("tambon_id");

-- CreateIndex
CREATE UNIQUE INDEX "households_household_code_key" ON "households"("household_code");

-- CreateIndex
CREATE INDEX "surveys_survey_year_survey_round_idx" ON "surveys"("survey_year", "survey_round");

-- CreateIndex
CREATE INDEX "surveys_member_id_idx" ON "surveys"("member_id");

-- AddForeignKey
ALTER TABLE "amphoes" ADD CONSTRAINT "amphoes_province_id_fkey" FOREIGN KEY ("province_id") REFERENCES "provinces"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tambons" ADD CONSTRAINT "tambons_amphoe_id_fkey" FOREIGN KEY ("amphoe_id") REFERENCES "amphoes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "villages" ADD CONSTRAINT "villages_tambon_id_fkey" FOREIGN KEY ("tambon_id") REFERENCES "tambons"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_prefix_id_fkey" FOREIGN KEY ("prefix_id") REFERENCES "prefixes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_position_id_fkey" FOREIGN KEY ("position_id") REFERENCES "positions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_facility_id_fkey" FOREIGN KEY ("facility_id") REFERENCES "facilities"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facilities" ADD CONSTRAINT "facilities_province_id_fkey" FOREIGN KEY ("province_id") REFERENCES "provinces"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facilities" ADD CONSTRAINT "facilities_amphoe_id_fkey" FOREIGN KEY ("amphoe_id") REFERENCES "amphoes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "facilities" ADD CONSTRAINT "facilities_tambon_id_fkey" FOREIGN KEY ("tambon_id") REFERENCES "tambons"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "service_areas" ADD CONSTRAINT "service_areas_facility_id_fkey" FOREIGN KEY ("facility_id") REFERENCES "facilities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "service_areas" ADD CONSTRAINT "service_areas_tambon_id_fkey" FOREIGN KEY ("tambon_id") REFERENCES "tambons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "service_areas" ADD CONSTRAINT "service_areas_village_id_fkey" FOREIGN KEY ("village_id") REFERENCES "villages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "equipment_categories" ADD CONSTRAINT "equipment_categories_type_id_fkey" FOREIGN KEY ("type_id") REFERENCES "equipment_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "equipments" ADD CONSTRAINT "equipments_equipment_type_id_fkey" FOREIGN KEY ("equipment_type_id") REFERENCES "equipment_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "equipments" ADD CONSTRAINT "equipments_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "equipment_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "equipments" ADD CONSTRAINT "equipments_status_id_fkey" FOREIGN KEY ("status_id") REFERENCES "equipment_statuses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "equipments" ADD CONSTRAINT "equipments_facility_id_fkey" FOREIGN KEY ("facility_id") REFERENCES "facilities"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "equipment_images" ADD CONSTRAINT "equipment_images_equipment_id_fkey" FOREIGN KEY ("equipment_id") REFERENCES "equipments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "material_inventories" ADD CONSTRAINT "material_inventories_material_id_fkey" FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "material_inventories" ADD CONSTRAINT "material_inventories_facility_id_fkey" FOREIGN KEY ("facility_id") REFERENCES "facilities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fiscal_year_material_assignments" ADD CONSTRAINT "fiscal_year_material_assignments_fiscal_year_id_fkey" FOREIGN KEY ("fiscal_year_id") REFERENCES "fiscal_years"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fiscal_year_material_assignments" ADD CONSTRAINT "fiscal_year_material_assignments_material_id_fkey" FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fiscal_year_equipment_category_assignments" ADD CONSTRAINT "fiscal_year_equipment_category_assignments_fiscal_year_id_fkey" FOREIGN KEY ("fiscal_year_id") REFERENCES "fiscal_years"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fiscal_year_equipment_category_assignments" ADD CONSTRAINT "fiscal_year_equipment_category_assignments_equipment_categ_fkey" FOREIGN KEY ("equipment_category_id") REFERENCES "equipment_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assistance_requests" ADD CONSTRAINT "assistance_requests_facility_id_fkey" FOREIGN KEY ("facility_id") REFERENCES "facilities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assistance_requests" ADD CONSTRAINT "assistance_requests_fiscal_year_id_fkey" FOREIGN KEY ("fiscal_year_id") REFERENCES "fiscal_years"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assistance_requests" ADD CONSTRAINT "assistance_requests_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "members"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assistance_requests" ADD CONSTRAINT "assistance_requests_facility_staff_id_fkey" FOREIGN KEY ("facility_staff_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assistance_request_equipment_categories" ADD CONSTRAINT "assistance_request_equipment_categories_assistance_request_fkey" FOREIGN KEY ("assistance_request_id") REFERENCES "assistance_requests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assistance_request_equipment_categories" ADD CONSTRAINT "assistance_request_equipment_categories_equipment_category_fkey" FOREIGN KEY ("equipment_category_id") REFERENCES "equipment_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assistance_request_materials" ADD CONSTRAINT "assistance_request_materials_assistance_request_id_fkey" FOREIGN KEY ("assistance_request_id") REFERENCES "assistance_requests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assistance_request_materials" ADD CONSTRAINT "assistance_request_materials_material_id_fkey" FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_order_equipment_categories" ADD CONSTRAINT "purchase_order_equipment_categories_purchase_order_id_fkey" FOREIGN KEY ("purchase_order_id") REFERENCES "purchase_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_order_equipment_categories" ADD CONSTRAINT "purchase_order_equipment_categories_equipment_category_id_fkey" FOREIGN KEY ("equipment_category_id") REFERENCES "equipment_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_order_equipment_categories" ADD CONSTRAINT "purchase_order_equipment_categories_facility_id_fkey" FOREIGN KEY ("facility_id") REFERENCES "facilities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_order_materials" ADD CONSTRAINT "purchase_order_materials_purchase_order_id_fkey" FOREIGN KEY ("purchase_order_id") REFERENCES "purchase_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_order_materials" ADD CONSTRAINT "purchase_order_materials_material_id_fkey" FOREIGN KEY ("material_id") REFERENCES "materials"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_order_materials" ADD CONSTRAINT "purchase_order_materials_facility_id_fkey" FOREIGN KEY ("facility_id") REFERENCES "facilities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "members" ADD CONSTRAINT "members_prefix_id_fkey" FOREIGN KEY ("prefix_id") REFERENCES "prefixes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "members" ADD CONSTRAINT "members_sex_id_fkey" FOREIGN KEY ("sex_id") REFERENCES "sexes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "members" ADD CONSTRAINT "members_province_id_fkey" FOREIGN KEY ("province_id") REFERENCES "provinces"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "members" ADD CONSTRAINT "members_amphoe_id_fkey" FOREIGN KEY ("amphoe_id") REFERENCES "amphoes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "members" ADD CONSTRAINT "members_tambon_id_fkey" FOREIGN KEY ("tambon_id") REFERENCES "tambons"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "members" ADD CONSTRAINT "members_village_id_fkey" FOREIGN KEY ("village_id") REFERENCES "villages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "members" ADD CONSTRAINT "members_household_id_fkey" FOREIGN KEY ("household_id") REFERENCES "households"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "households" ADD CONSTRAINT "households_province_id_fkey" FOREIGN KEY ("province_id") REFERENCES "provinces"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "households" ADD CONSTRAINT "households_amphoe_id_fkey" FOREIGN KEY ("amphoe_id") REFERENCES "amphoes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "households" ADD CONSTRAINT "households_tambon_id_fkey" FOREIGN KEY ("tambon_id") REFERENCES "tambons"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "households" ADD CONSTRAINT "households_village_id_fkey" FOREIGN KEY ("village_id") REFERENCES "villages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "surveys" ADD CONSTRAINT "surveys_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "members"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "surveys" ADD CONSTRAINT "surveys_patient_type_id_fkey" FOREIGN KEY ("patient_type_id") REFERENCES "patient_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "surveys" ADD CONSTRAINT "surveys_disability_type_id_fkey" FOREIGN KEY ("disability_type_id") REFERENCES "disability_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
