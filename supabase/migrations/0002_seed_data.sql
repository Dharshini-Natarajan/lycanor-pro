-- =============================================================================
-- LYCANOR — Seed Data for 15 Service Departments & 24 Learning Categories
-- Generated from src/data/services-catalog.ts and src/data/learning-catalog.ts
-- =============================================================================

do $$
declare
  v_cat_id uuid;
  v_path_id uuid;
  v_mod_id uuid;
  v_topic_id uuid;
begin
  -- Department 1: Software Engineering
  insert into public.service_categories (department_number, slug, name, description, icon_name, is_featured, is_enabled, order_index)
  values (1, 'software-engineering', 'Software Engineering', 'Custom web platforms, full-stack applications, backend APIs, portals, and enterprise system modernisation.', 'Code2', true, true, 1)
  on conflict (slug) do update set name = excluded.name, description = excluded.description, icon_name = excluded.icon_name, is_featured = excluded.is_featured
  returning id into v_cat_id;
  delete from public.service_subcategories where category_id = v_cat_id;
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'Business websites', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'Corporate websites', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'Portfolio websites', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'Landing pages', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'E-commerce', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'Booking websites', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'Education portals', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'College websites', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'Hospital websites', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'Restaurant websites', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'Real-estate websites', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'Job portals', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'Community platforms', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'Membership websites', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'SaaS applications', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'Customer portals', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'Employee portals', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'Admin dashboards', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'Learning management systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'Content management systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'Event platforms', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'Marketplace platforms', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'CRM systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Web Development', 'ERP systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Backend', 'Backend development', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Backend', 'API development', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Backend', 'Full-stack applications', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Backend', 'Custom software', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Backend', 'Database-connected applications', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Backend', 'Legacy software modernisation', true);

  -- Department 2: Mobile App Development
  insert into public.service_categories (department_number, slug, name, description, icon_name, is_featured, is_enabled, order_index)
  values (2, 'mobile-app-development', 'Mobile App Development', 'Native Android, iOS, and cross-platform mobile applications with production deployment and ongoing maintenance.', 'Smartphone', true, true, 2)
  on conflict (slug) do update set name = excluded.name, description = excluded.description, icon_name = excluded.icon_name, is_featured = excluded.is_featured
  returning id into v_cat_id;
  delete from public.service_subcategories where category_id = v_cat_id;
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Android', 'Native Android', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Android', 'Kotlin', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Android', 'Java', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Android', 'Maintenance', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Android', 'Bug fixing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Android', 'Play Store deployment', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'iOS', 'Swift', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'iOS', 'iPhone applications', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'iOS', 'iPad applications', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'iOS', 'App Store deployment', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'iOS', 'Maintenance', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cross-Platform', 'Flutter', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cross-Platform', 'React Native', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cross-Platform', 'Ionic', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Additional Capabilities', 'UI/UX', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Additional Capabilities', 'Authentication', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Additional Capabilities', 'Push notifications', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Additional Capabilities', 'Maps', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Additional Capabilities', 'Payment gateways', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Additional Capabilities', 'Chat', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Additional Capabilities', 'Booking', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Additional Capabilities', 'GPS tracking', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Additional Capabilities', 'Analytics', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Additional Capabilities', 'Testing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Additional Capabilities', 'Maintenance', true);

  -- Department 3: AI and Machine Learning
  insert into public.service_categories (department_number, slug, name, description, icon_name, is_featured, is_enabled, order_index)
  values (3, 'ai-and-machine-learning', 'AI and Machine Learning', 'Applied AI applications, generative AI, RAG knowledge systems, machine learning models, computer vision, and AI consulting.', 'Sparkles', true, true, 3)
  on conflict (slug) do update set name = excluded.name, description = excluded.description, icon_name = excluded.icon_name, is_featured = excluded.is_featured
  returning id into v_cat_id;
  delete from public.service_subcategories where category_id = v_cat_id;
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'AI Applications', 'AI chatbots', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'AI Applications', 'AI assistants', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'AI Applications', 'AI customer support', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'AI Applications', 'Recommendation systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'AI Applications', 'AI search', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'AI Applications', 'Document analysis', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'AI Applications', 'Content generation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'AI Applications', 'Summarisation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'AI Applications', 'Classification', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'AI Applications', 'Prediction', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'AI Applications', 'Automation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Generative AI', 'LLM applications', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Generative AI', 'RAG systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Generative AI', 'AI agents', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Generative AI', 'AI copilots', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Generative AI', 'Prompt engineering', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Generative AI', 'Custom knowledge-base chatbots', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Generative AI', 'Document Q&A', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Generative AI', 'AI-powered search', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Generative AI', 'AI workflow automation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Generative AI', 'Multi-agent systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Machine Learning', 'Classification', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Machine Learning', 'Regression', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Machine Learning', 'Clustering', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Machine Learning', 'Recommendation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Machine Learning', 'Forecasting', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Machine Learning', 'Anomaly detection', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Machine Learning', 'Predictive analytics', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Machine Learning', 'Sentiment analysis', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Machine Learning', 'NLP', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Machine Learning', 'Computer vision', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Computer Vision', 'Object detection', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Computer Vision', 'Image classification', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Computer Vision', 'Face detection', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Computer Vision', 'OCR', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Computer Vision', 'Document processing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Computer Vision', 'Industrial inspection', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Computer Vision', 'Image segmentation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Computer Vision', 'Video analytics', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'AI Consulting', 'Business-process analysis', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'AI Consulting', 'AI feasibility assessment', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'AI Consulting', 'Automation opportunities', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'AI Consulting', 'AI implementation recommendations', true);

  -- Department 4: Data Science and Data Engineering
  insert into public.service_categories (department_number, slug, name, description, icon_name, is_featured, is_enabled, order_index)
  values (4, 'data-science-and-data-engineering', 'Data Science and Data Engineering', 'Analytics, BI dashboards, predictive modelling, and scalable ETL/ELT pipelines across modern data stacks.', 'BarChart3', true, true, 4)
  on conflict (slug) do update set name = excluded.name, description = excluded.description, icon_name = excluded.icon_name, is_featured = excluded.is_featured
  returning id into v_cat_id;
  delete from public.service_subcategories where category_id = v_cat_id;
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Data Analysis', 'Excel analytics', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Data Analysis', 'SQL analytics', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Data Analysis', 'Python analytics', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Data Analysis', 'Statistical analysis', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Data Analysis', 'Data cleaning', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Data Analysis', 'Data transformation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Data Analysis', 'Exploratory data analysis', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Business Intelligence', 'Power BI', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Business Intelligence', 'Tableau', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Business Intelligence', 'Looker', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Business Intelligence', 'KPI dashboards', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Business Intelligence', 'Sales dashboards', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Business Intelligence', 'Financial dashboards', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Business Intelligence', 'HR dashboards', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Business Intelligence', 'Marketing dashboards', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Advanced Analytics', 'Predictive analytics', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Advanced Analytics', 'Customer segmentation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Advanced Analytics', 'Sales forecasting', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Advanced Analytics', 'Demand forecasting', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Advanced Analytics', 'Churn prediction', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Advanced Analytics', 'Risk analysis', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Advanced Analytics', 'Fraud detection', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Data Engineering', 'Database design', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Data Engineering', 'ETL and ELT', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Data Engineering', 'Data warehouses', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Data Engineering', 'Data lakes', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Data Engineering', 'Data integration', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Data Engineering', 'Data migration', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Data Engineering', 'Batch processing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Data Engineering', 'Real-time pipelines', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Data Engineering', 'Data quality monitoring', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Technologies', 'Python', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Technologies', 'SQL', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Technologies', 'Spark', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Technologies', 'Kafka', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Technologies', 'Airflow', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Technologies', 'dbt', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Technologies', 'Snowflake', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Technologies', 'BigQuery', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Technologies', 'Databricks', true);

  -- Department 5: Cloud and DevOps
  insert into public.service_categories (department_number, slug, name, description, icon_name, is_featured, is_enabled, order_index)
  values (5, 'cloud-and-devops', 'Cloud and DevOps', 'Multi-cloud architecture, CI/CD automation, container orchestration, reliability engineering, and cloud cost optimisation.', 'Cloud', false, true, 5)
  on conflict (slug) do update set name = excluded.name, description = excluded.description, icon_name = excluded.icon_name, is_featured = excluded.is_featured
  returning id into v_cat_id;
  delete from public.service_subcategories where category_id = v_cat_id;
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'AWS deployment', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'Azure deployment', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'Google Cloud deployment', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'Cloud migration', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'Cloud configuration', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'Cloud storage', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'Cloud databases', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'Server setup', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'Cloud monitoring', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'Backup systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'Disaster recovery', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'CI/CD', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'Docker', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'Kubernetes', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'GitHub Actions', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'Jenkins', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'Infrastructure automation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'Deployment automation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'Cost optimisation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'Performance optimisation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Cloud & Infrastructure', 'Security configuration', true);

  -- Department 6: Cybersecurity
  insert into public.service_categories (department_number, slug, name, description, icon_name, is_featured, is_enabled, order_index)
  values (6, 'cybersecurity', 'Cybersecurity', 'Authorised security audits, OWASP assessments, secure code reviews, access-control audits, and compliance readiness.', 'ShieldCheck', false, true, 6)
  on conflict (slug) do update set name = excluded.name, description = excluded.description, icon_name = excluded.icon_name, is_featured = excluded.is_featured
  returning id into v_cat_id;
  delete from public.service_subcategories where category_id = v_cat_id;
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Security Engagements', 'Security audits', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Security Engagements', 'Vulnerability assessments', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Security Engagements', 'Website security audits', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Security Engagements', 'Application security testing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Security Engagements', 'Network security assessments', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Security Engagements', 'Cloud security assessments', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Security Engagements', 'Access-control reviews', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Security Engagements', 'Security monitoring', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Security Engagements', 'Secure coding reviews', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Security Engagements', 'OWASP-based assessments', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Security Engagements', 'Authentication reviews', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Security Engagements', 'Authorisation reviews', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Security Engagements', 'API security', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Security Engagements', 'Security documentation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Security Engagements', 'Security awareness training', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Security Engagements', 'Compliance assistance', true);

  -- Department 7: UI/UX and Product Design
  insert into public.service_categories (department_number, slug, name, description, icon_name, is_featured, is_enabled, order_index)
  values (7, 'ui-ux-and-product-design', 'UI/UX and Product Design', 'Human-centred interface design, user research, interactive prototypes, and scalable design systems.', 'Palette', true, true, 7)
  on conflict (slug) do update set name = excluded.name, description = excluded.description, icon_name = excluded.icon_name, is_featured = excluded.is_featured
  returning id into v_cat_id;
  delete from public.service_subcategories where category_id = v_cat_id;
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'UI Design', 'Website UI', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'UI Design', 'Mobile app UI', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'UI Design', 'Dashboard UI', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'UI Design', 'SaaS interfaces', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'UI Design', 'Admin panels', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'UI Design', 'E-commerce UI', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'UI Design', 'Landing pages', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'UX Research & Architecture', 'User research', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'UX Research & Architecture', 'User flows', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'UX Research & Architecture', 'Information architecture', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'UX Research & Architecture', 'Wireframes', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'UX Research & Architecture', 'Prototypes', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'UX Research & Architecture', 'Usability testing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'UX Research & Architecture', 'UX audits', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Design Systems', 'Component libraries', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Design Systems', 'Brand guidelines', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Design Systems', 'Figma libraries', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Design Systems', 'Design specifications', true);

  -- Department 8: Software Testing and QA
  insert into public.service_categories (department_number, slug, name, description, icon_name, is_featured, is_enabled, order_index)
  values (8, 'software-testing-and-qa', 'Software Testing and QA', 'Comprehensive manual testing, automated browser & API test suites, and structured QA documentation.', 'CheckCircle2', false, true, 8)
  on conflict (slug) do update set name = excluded.name, description = excluded.description, icon_name = excluded.icon_name, is_featured = excluded.is_featured
  returning id into v_cat_id;
  delete from public.service_subcategories where category_id = v_cat_id;
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Manual Testing', 'Functional testing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Manual Testing', 'Regression testing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Manual Testing', 'Smoke testing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Manual Testing', 'Sanity testing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Manual Testing', 'UI testing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Manual Testing', 'Compatibility testing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Manual Testing', 'Cross-browser testing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Manual Testing', 'Mobile testing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Manual Testing', 'User acceptance testing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Test Automation', 'Selenium', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Test Automation', 'Playwright', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Test Automation', 'Cypress', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Test Automation', 'Appium', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Test Automation', 'API automation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'QA Documentation', 'Test cases', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'QA Documentation', 'Test plans', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'QA Documentation', 'Bug reports', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'QA Documentation', 'Test reports', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'QA Documentation', 'Regression reports', true);

  -- Department 9: Business Software and Enterprise Solutions
  insert into public.service_categories (department_number, slug, name, description, icon_name, is_featured, is_enabled, order_index)
  values (9, 'business-software-and-enterprise-solutions', 'Business Software and Enterprise Solutions', 'Tailored ERP, CRM, HRMS, billing, inventory, startup MVPs, and internal business operations software.', 'Building2', false, true, 9)
  on conflict (slug) do update set name = excluded.name, description = excluded.description, icon_name = excluded.icon_name, is_featured = excluded.is_featured
  returning id into v_cat_id;
  delete from public.service_subcategories where category_id = v_cat_id;
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Enterprise Systems', 'ERP', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Enterprise Systems', 'CRM', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Enterprise Systems', 'HRMS', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Enterprise Systems', 'Inventory management', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Enterprise Systems', 'Billing systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Enterprise Systems', 'Accounting systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Enterprise Systems', 'Payroll systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Enterprise Systems', 'Procurement systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Enterprise Systems', 'Sales management', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Enterprise Systems', 'Employee management', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Enterprise Systems', 'Project management', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Enterprise Systems', 'Custom internal tools', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Enterprise Systems', 'SaaS development', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Enterprise Systems', 'Startup development', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Enterprise Systems', 'MVP development', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Enterprise Systems', 'Database services', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Enterprise Systems', 'Legacy system modernisation', true);

  -- Department 10: Automation and Integration
  insert into public.service_categories (department_number, slug, name, description, icon_name, is_featured, is_enabled, order_index)
  values (10, 'automation-and-integration', 'Automation and Integration', 'Workflow automation, RPA, third-party API integrations, webhooks, and AI-orchestrated business processes.', 'Workflow', false, true, 10)
  on conflict (slug) do update set name = excluded.name, description = excluded.description, icon_name = excluded.icon_name, is_featured = excluded.is_featured
  returning id into v_cat_id;
  delete from public.service_subcategories where category_id = v_cat_id;
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Business Automation', 'Excel processing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Business Automation', 'Report generation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Business Automation', 'Email processing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Business Automation', 'Data entry', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Business Automation', 'Invoice processing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Business Automation', 'Document processing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Business Automation', 'Notifications', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Business Automation', 'Employee workflows', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Business Automation', 'Customer onboarding', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Business Automation', 'Lead processing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'RPA', 'Browser automation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'RPA', 'Desktop automation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'RPA', 'Data extraction', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'RPA', 'Workflow automation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'API Integration', 'Payment gateways', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'API Integration', 'WhatsApp APIs', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'API Integration', 'Email', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'API Integration', 'SMS', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'API Integration', 'CRM', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'API Integration', 'ERP', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'API Integration', 'Google Maps', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'API Integration', 'Social media APIs', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'API Integration', 'Accounting software', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'API Integration', 'Authentication', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'API Integration', 'AI APIs', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'API Integration', 'Webhooks', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'AI Automation', 'Intelligent workflows', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'AI Automation', 'AI-powered process automation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'AI Automation', 'Agent-based workflows', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'AI Automation', 'AI and API integration', true);

  -- Department 11: Digital Marketing and SEO
  insert into public.service_categories (department_number, slug, name, description, icon_name, is_featured, is_enabled, order_index)
  values (11, 'digital-marketing-and-seo', 'Digital Marketing and SEO', 'Technical SEO, Core Web Vitals performance optimisation, analytics tracking, and marketing automation.', 'TrendingUp', false, true, 11)
  on conflict (slug) do update set name = excluded.name, description = excluded.description, icon_name = excluded.icon_name, is_featured = excluded.is_featured
  returning id into v_cat_id;
  delete from public.service_subcategories where category_id = v_cat_id;
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'SEO', 'Technical SEO', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'SEO', 'On-page SEO', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'SEO', 'Keyword research', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'SEO', 'SEO audits', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'SEO', 'Structured data', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'SEO', 'SEO reporting', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Website Optimisation', 'Page speed', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Website Optimisation', 'Core Web Vitals', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Website Optimisation', 'Mobile optimisation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Website Optimisation', 'Conversion optimisation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Marketing Technology', 'Social media management', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Marketing Technology', 'Content calendars', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Marketing Technology', 'Marketing analytics', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Marketing Technology', 'Email marketing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Marketing Technology', 'Marketing automation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Marketing Technology', 'Campaign dashboards', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Marketing Technology', 'Lead generation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Marketing Technology', 'Landing pages', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Marketing Technology', 'Conversion tracking', true);

  -- Department 12: Content and Creative Production
  insert into public.service_categories (department_number, slug, name, description, icon_name, is_featured, is_enabled, order_index)
  values (12, 'content-and-creative-production', 'Content and Creative Production', 'Video production, motion graphics, brand identity, graphic design, technical copywriting, and educational media.', 'Film', false, true, 12)
  on conflict (slug) do update set name = excluded.name, description = excluded.description, icon_name = excluded.icon_name, is_featured = excluded.is_featured
  returning id into v_cat_id;
  delete from public.service_subcategories where category_id = v_cat_id;
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Video Production', 'YouTube video editing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Video Production', 'Instagram Reels', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Video Production', 'Short-form videos', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Video Production', 'Long-form editing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Video Production', 'Product videos', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Video Production', 'Promotional videos', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Video Production', 'Corporate videos', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Video Production', 'Explainer videos', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Video Production', 'Educational videos', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Video Production', 'Interview editing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Video Production', 'Podcast editing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Video Production', 'Subtitles and captions', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Video Production', 'Audio enhancement', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Video Production', 'Motion graphics', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Video Production', 'Animation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Video Production', 'Colour correction', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Video Production', 'Video optimisation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Graphic Design', 'Social media designs', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Graphic Design', 'Posters', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Graphic Design', 'Banners', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Graphic Design', 'Infographics', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Graphic Design', 'Presentation designs', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Graphic Design', 'Brochures', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Graphic Design', 'Thumbnails', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Graphic Design', 'Brand assets', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Graphic Design', 'Marketing creatives', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Graphic Design', 'Digital illustrations', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Content', 'Social media content', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Content', 'Content calendars', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Content', 'Blog writing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Content', 'Website content', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Content', 'Product descriptions', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Content', 'Technical writing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Content', 'Scriptwriting', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Content', 'Storytelling', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Content', 'Copywriting', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Content', 'Educational content', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Branding & Identity', 'Branding', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Branding & Identity', 'Logo design', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Branding & Identity', 'Visual identity', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Branding & Identity', 'Presentation production', true);

  -- Department 13: Technical and Business Research
  insert into public.service_categories (department_number, slug, name, description, icon_name, is_featured, is_enabled, order_index)
  values (13, 'technical-and-business-research', 'Technical and Business Research', 'Feasibility studies, competitor analysis, rapid PoCs, developer documentation, SOPs, and knowledge bases.', 'BookOpenCheck', false, true, 13)
  on conflict (slug) do update set name = excluded.name, description = excluded.description, icon_name = excluded.icon_name, is_featured = excluded.is_featured
  returning id into v_cat_id;
  delete from public.service_subcategories where category_id = v_cat_id;
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Research & Documentation', 'Technology research', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Research & Documentation', 'Competitor research', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Research & Documentation', 'Proof-of-concept development', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Research & Documentation', 'Prototype development', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Research & Documentation', 'AI feasibility studies', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Research & Documentation', 'Product research', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Research & Documentation', 'Market research', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Research & Documentation', 'Technical research', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Research & Documentation', 'Open-source research', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Research & Documentation', 'Literature reviews', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Research & Documentation', 'API documentation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Research & Documentation', 'Developer documentation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Research & Documentation', 'User manuals', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Research & Documentation', 'Installation guides', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Research & Documentation', 'Product documentation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Research & Documentation', 'SOPs', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Research & Documentation', 'Knowledge bases', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Research & Documentation', 'Technical reports', true);

  -- Department 14: Specialised and Industry-Specific Technology
  insert into public.service_categories (department_number, slug, name, description, icon_name, is_featured, is_enabled, order_index)
  values (14, 'specialised-and-industry-technology', 'Specialised and Industry-Specific Technology', 'Vertical software engineering for EdTech, Healthcare, FinTech, Real Estate, Logistics, Manufacturing, Retail, Web3, XR, and IoT.', 'Layers', false, true, 14)
  on conflict (slug) do update set name = excluded.name, description = excluded.description, icon_name = excluded.icon_name, is_featured = excluded.is_featured
  returning id into v_cat_id;
  delete from public.service_subcategories where category_id = v_cat_id;
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'EdTech', 'LMS', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'EdTech', 'Online examinations', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'EdTech', 'Quiz platforms', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'EdTech', 'Student portals', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'EdTech', 'Faculty portals', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'EdTech', 'Attendance systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'EdTech', 'Assignment systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'EdTech', 'AI tutors', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'EdTech', 'Learning analytics', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Healthcare', 'Hospital management', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Healthcare', 'Appointment systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Healthcare', 'Patient portals', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Healthcare', 'Pharmacy management', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Healthcare', 'Laboratory management', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Healthcare', 'Healthcare dashboards', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Healthcare', 'Telemedicine', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Healthcare', 'Healthcare analytics', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'FinTech', 'Payment applications', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'FinTech', 'Expense management', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'FinTech', 'Financial dashboards', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'FinTech', 'Invoice systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'FinTech', 'Accounting applications', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'FinTech', 'Financial analytics', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'FinTech', 'Fraud detection', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'FinTech', 'Risk analytics', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Real Estate', 'Property listings', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Real Estate', 'Property management', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Real Estate', 'Tenant management', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Real Estate', 'Rent management', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Real Estate', 'Agent CRM', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Real Estate', 'Property analytics', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Logistics', 'Fleet management', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Logistics', 'Vehicle tracking', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Logistics', 'Route optimisation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Logistics', 'Delivery management', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Logistics', 'Shipment tracking', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Logistics', 'Warehouse systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Manufacturing', 'Production dashboards', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Manufacturing', 'Inventory systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Manufacturing', 'Machine monitoring', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Manufacturing', 'Quality management', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Manufacturing', 'Predictive maintenance', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Manufacturing', 'IoT dashboards', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Retail', 'POS systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Retail', 'Inventory', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Retail', 'Customer loyalty', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Retail', 'Retail analytics', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Retail', 'Recommendation systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Other Specialised Technologies', 'Blockchain', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Other Specialised Technologies', 'Web3', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Other Specialised Technologies', 'Smart contracts', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Other Specialised Technologies', 'AR/VR/XR', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Other Specialised Technologies', 'Game development', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Other Specialised Technologies', 'Unity', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Other Specialised Technologies', 'Unreal Engine', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Other Specialised Technologies', 'IoT applications', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Other Specialised Technologies', 'Sensor dashboards', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Other Specialised Technologies', 'Device monitoring', true);

  -- Department 15: Managed IT, Talent and Project Services
  insert into public.service_categories (department_number, slug, name, description, icon_name, is_featured, is_enabled, order_index)
  values (15, 'managed-it-talent-and-project-services', 'Managed IT, Talent and Project Services', 'Long-term system maintenance, IT support, customer support tooling, managed talent sourcing, and end-to-end project delivery.', 'Briefcase', true, true, 15)
  on conflict (slug) do update set name = excluded.name, description = excluded.description, icon_name = excluded.icon_name, is_featured = excluded.is_featured
  returning id into v_cat_id;
  delete from public.service_subcategories where category_id = v_cat_id;
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Maintenance', 'Bug fixes', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Maintenance', 'Security updates', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Maintenance', 'Content updates', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Maintenance', 'Performance optimisation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Maintenance', 'Backups', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Maintenance', 'API maintenance', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Maintenance', 'Database maintenance', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Maintenance', 'Version upgrades', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Maintenance', 'Feature modifications', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'IT Support', 'Troubleshooting', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'IT Support', 'Software installation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'IT Support', 'Account assistance', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'IT Support', 'Application troubleshooting', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'IT Support', 'Database support', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'IT Support', 'Server support', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'IT Support', 'Network troubleshooting', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Customer Support Technology', 'Chat support', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Customer Support Technology', 'Ticketing systems', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Customer Support Technology', 'Knowledge bases', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Customer Support Technology', 'AI customer support', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Customer Support Technology', 'Support analytics', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Talent and Project Services', 'Project-based outsourcing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Talent and Project Services', 'Temporary workforce', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Talent and Project Services', 'Staff augmentation', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Talent and Project Services', 'Student developer sourcing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Talent and Project Services', 'Designer sourcing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Talent and Project Services', 'Tester sourcing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Talent and Project Services', 'Data analyst sourcing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Talent and Project Services', 'AI talent sourcing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Talent and Project Services', 'Technical writer sourcing', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Project Delivery', 'Requirement analysis', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Project Delivery', 'Project planning', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Project Delivery', 'Team coordination', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Project Delivery', 'Quality assurance', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Project Delivery', 'Final delivery', true);
  insert into public.service_subcategories (category_id, group_name, name, is_enabled) values (v_cat_id, 'Project Delivery', 'Maintenance', true);

  -- Learning Path: Web Development Foundations to Production
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('web-development', 'Web Development Foundations to Production', 'Web development', 'Master semantic HTML, modern responsive CSS, JavaScript fundamentals, accessibility, and connecting real APIs from scratch.', 'Master semantic HTML, modern responsive CSS, JavaScript fundamentals, accessibility, and connecting real APIs from scratch. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Basic computer literacy', 'Curiosity to build and debug step-by-step']::text[], 64, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Semantic HTML & Accessible Structure', 'Learn how browsers and screen readers interpret web documents cleanly.', 1, array['Author valid semantic landmarks (header, nav, main, footer)', 'Build accessible forms with explicit labels and validation']::text[], 'Must be able to structure a multi-section webpage from memory without div-soup.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Document Landmarks & Heading Hierarchy', 'Understand semantic tags, ARIA landmarks, and outline structure.', 'Practical Mastery — zero non-semantic clickable divs.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Refactor a div-based landing page into header, nav, main, section, and footer.', 'Audit your own page headings and fix any skipped heading levels.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'MDN: HTML Elements Reference', 'documentation', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Document Landmarks & Heading Hierarchy — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Accessible Forms & Native Validation', 'Use label/for, autocomplete, required, and accessible error states.', 'Practical Mastery — test keyboard navigation with Tab only.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Build a registration form with name, email, DOB, and password reveal toggle.', 'Add clear validation hints linked with aria-describedby.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'web.dev: Learn Forms', 'documentation', 'https://web.dev/learn/forms/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Accessible Forms & Native Validation — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Build a Semantic Portfolio & Enquiry Page', 'Learn how browsers and screen readers interpret web documents cleanly.', 'Create a responsive personal showcase page with semantic landmarks, an accessible contact form, and proper heading hierarchy.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Responsive CSS Layout Systems', 'Master Flexbox, CSS Grid, fluid typography, and mobile-first breakpoints.', 2, array['Build complex 2D layouts with CSS Grid and 1D alignment with Flexbox', 'Design deliberately for mobile, tablet, and desktop viewports']::text[], 'Confident building layouts without CSS frameworks before using Tailwind.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Flexbox & CSS Grid Architecture', 'Combine Grid for page shells with Flexbox for component internals.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Create a responsive dashboard shell with sticky header and sidebar.', 'Convert a fixed-width layout into an intrinsic auto-fit Grid.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'MDN: CSS Grid Layout', 'documentation', 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Flexbox & CSS Grid Architecture — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Mobile-First Breakpoints & Design Tokens', 'Maintain consistent colour, spacing, and typography tokens.', 'Applied Fluency.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Define CSS custom properties for surfaces, text contrast, and spacing.', 'Verify zero horizontal overflow at 360px viewport width.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'web.dev: Responsive Design', 'documentation', 'https://web.dev/learn/design/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Mobile-First Breakpoints & Design Tokens — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Build a Responsive Services Directory Layout', 'Master Flexbox, CSS Grid, fluid typography, and mobile-first breakpoints.', 'Implement a 3-column desktop / 2-column tablet / 1-column mobile card grid with a collapsible mobile navigation drawer.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 3: JavaScript & API Integration', 'Write clean asynchronous JavaScript, handle DOM events, and connect REST APIs.', 3, array['Manipulate DOM state safely without XSS vulnerabilities', 'Fetch JSON APIs with proper loading, empty, and error states']::text[], 'Able to build interactive multi-state web tools independently.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Modern ES Modules, Async/Await & Fetch', 'Handle promises, HTTP status codes, and structured error handling.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Fetch public repository data and render cards with loading skeletons.', 'Add retry handling and explicit user error feedback when offline.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'MDN: Using the Fetch API', 'documentation', 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Modern ES Modules, Async/Await & Fetch — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Connect a Live API Search & Filter App', 'Write clean asynchronous JavaScript, handle DOM events, and connect REST APIs.', 'Build an interactive directory that fetches JSON data, filters in real time, persists bookmarks, and handles network failures gracefully.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'Production-Ready Multi-Page Organisation Website', 'Design and deploy a responsive, accessible multi-page website for a real-world community or local business with form validation, dynamic search, and API integration.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: Frontend development — Complete Practical Roadmap
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('frontend-development', 'Frontend development — Complete Practical Roadmap', 'Frontend development', 'Structured, hands-on Frontend development pathway taking you from foundational concepts to verifiable real-world deliverables.', 'Structured, hands-on Frontend development pathway taking you from foundational concepts to verifiable real-world deliverables. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Consistent daily study commitment', 'Willingness to practise through real exercises']::text[], 45, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Core Foundations of Frontend development', 'Establish mental models, terminology, tooling, and disciplined habits in Frontend development.', 1, array['Understand core principles and standard workflows in Frontend development', 'Complete foundational exercises without copying blindly']::text[], 'Concept clarity + independent small-scale execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Core Concepts & Tooling Setup in Frontend development', 'Set up your workspace, learn essential vocabulary, and explore real industry outputs.', 'Foundational Fluency.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Walk through a complete starter example in Frontend development step by step.', 'Reproduce the starter workflow independently and log 3 key takeaways in Study Studio.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Frontend development Reference Overview', 'documentation', 'https://developer.mozilla.org/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Core Concepts & Tooling Setup in Frontend development — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Structured Practice & Quality Standards', 'Learn how professionals structure, review, and troubleshoot Frontend development work.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Compare a weak beginner output against a clean, structured solution.', 'Complete a mini diagnostic exercise and ask Lyca to critique your approach.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Study Studio Practice', 'documentation', '/study-studio', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Structured Practice & Quality Standards — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Frontend development Foundation Practical Task', 'Establish mental models, terminology, tooling, and disciplined habits in Frontend development.', 'Apply Module 1 concepts in Frontend development to produce a clean, documented starter artifact and explain your choices.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Applied Frontend development Execution & Review', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 2, array['Execute multi-step Frontend development tasks under realistic constraints', 'Present and defend your work clearly for peer and mentor review']::text[], 'Portfolio-ready execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Real-World Workflow & Troubleshooting', 'Handle common edge cases, revisions, and quality checklists in Frontend development.', 'Applied Readiness.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Resolve a realistic broken or incomplete brief from requirements to final export.', 'Submit your module artifact for AI preliminary review and human verification.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Assessments Guide', 'documentation', '/assessments', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Real-World Workflow & Troubleshooting — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Frontend development Applied Module Deliverable', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 'Build an end-to-end module deliverable in Frontend development with screenshots, repository or asset links, and a written reflection.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'Frontend development Capstone Final Project', 'Synthesise everything learned in Frontend development into an original, documented capstone project demonstrating practical competence, problem-solving, and presentation clarity.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: Backend development — Complete Practical Roadmap
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('backend-development', 'Backend development — Complete Practical Roadmap', 'Backend development', 'Structured, hands-on Backend development pathway taking you from foundational concepts to verifiable real-world deliverables.', 'Structured, hands-on Backend development pathway taking you from foundational concepts to verifiable real-world deliverables. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Consistent daily study commitment', 'Willingness to practise through real exercises']::text[], 45, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Core Foundations of Backend development', 'Establish mental models, terminology, tooling, and disciplined habits in Backend development.', 1, array['Understand core principles and standard workflows in Backend development', 'Complete foundational exercises without copying blindly']::text[], 'Concept clarity + independent small-scale execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Core Concepts & Tooling Setup in Backend development', 'Set up your workspace, learn essential vocabulary, and explore real industry outputs.', 'Foundational Fluency.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Walk through a complete starter example in Backend development step by step.', 'Reproduce the starter workflow independently and log 3 key takeaways in Study Studio.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Backend development Reference Overview', 'documentation', 'https://developer.mozilla.org/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Core Concepts & Tooling Setup in Backend development — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Structured Practice & Quality Standards', 'Learn how professionals structure, review, and troubleshoot Backend development work.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Compare a weak beginner output against a clean, structured solution.', 'Complete a mini diagnostic exercise and ask Lyca to critique your approach.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Study Studio Practice', 'documentation', '/study-studio', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Structured Practice & Quality Standards — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Backend development Foundation Practical Task', 'Establish mental models, terminology, tooling, and disciplined habits in Backend development.', 'Apply Module 1 concepts in Backend development to produce a clean, documented starter artifact and explain your choices.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Applied Backend development Execution & Review', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 2, array['Execute multi-step Backend development tasks under realistic constraints', 'Present and defend your work clearly for peer and mentor review']::text[], 'Portfolio-ready execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Real-World Workflow & Troubleshooting', 'Handle common edge cases, revisions, and quality checklists in Backend development.', 'Applied Readiness.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Resolve a realistic broken or incomplete brief from requirements to final export.', 'Submit your module artifact for AI preliminary review and human verification.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Assessments Guide', 'documentation', '/assessments', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Real-World Workflow & Troubleshooting — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Backend development Applied Module Deliverable', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 'Build an end-to-end module deliverable in Backend development with screenshots, repository or asset links, and a written reflection.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'Backend development Capstone Final Project', 'Synthesise everything learned in Backend development into an original, documented capstone project demonstrating practical competence, problem-solving, and presentation clarity.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: Full-Stack TypeScript, Next.js & PostgreSQL Engineering
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('full-stack-development', 'Full-Stack TypeScript, Next.js & PostgreSQL Engineering', 'Full-stack development', 'Architect secure full-stack applications with React, Next.js App Router, REST/Server Actions, PostgreSQL, and role-based access control.', 'Architect secure full-stack applications with React, Next.js App Router, REST/Server Actions, PostgreSQL, and role-based access control. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['HTML/CSS/JS fundamentals', 'Basic SQL familiarity helpful']::text[], 85, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Modern React & TypeScript Architecture', 'Design reusable typed UI components, accessible dialogs, and predictable client state.', 1, array['Model domain entities with strict TypeScript interfaces and Zod schemas', 'Build accessible forms and server-backed mutations']::text[], 'Zero `any` types; clean separation of UI and domain logic.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Type-Safe Forms, Zod Validation & API Contracts', 'Share validation schemas cleanly between client UX and server security.', 'Production Standard.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Validate a multi-field enquiry payload on both form blur and API route.', 'Add field-level error focus routing on invalid submit.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Next.js Documentation', 'documentation', 'https://nextjs.org/docs', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Type-Safe Forms, Zod Validation & API Contracts — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Build a Typed CRUD Workspace Module', 'Design reusable typed UI components, accessible dialogs, and predictable client state.', 'Create a responsive task-board module in Next.js + TypeScript with Zod validation and optimistic error recovery.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Relational Databases, Auth & Row-Level Security', 'Model relational schemas in PostgreSQL and enforce backend permissions.', 2, array['Design normalised tables with foreign keys and indexes', 'Write PostgreSQL Row-Level Security policies to prevent data leaks']::text[], 'Security-first mindset — never rely solely on UI hiding.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'PostgreSQL RLS & Server-Side Authorization', 'Enforce strict tenant and role isolation at the database layer.', 'Production Standard.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Verify that a company role cannot query another company or private learner rows.', 'Write access-control tests asserting 403 Forbidden for unauthorised roles.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Supabase Row Level Security Guide', 'documentation', 'https://supabase.com/docs/guides/database/postgres/row-level-security', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'PostgreSQL RLS & Server-Side Authorization — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Design & Secure a Multi-Role Backend Endpoint', 'Model relational schemas in PostgreSQL and enforce backend permissions.', 'Implement an authenticated API route with role verification, input sanitisation, and audit logging.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'Production Full-Stack Client & Project Tracking System', 'Build and document a full-stack Next.js + PostgreSQL application with authentication, role isolation, file uploads, and automated verification tests.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: Python Programming for Real-World Problem Solving
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('python-programming', 'Python Programming for Real-World Problem Solving', 'Python programming', 'Go from Python basics to clean object-oriented design, file handling, data processing, and CLI/automation utilities.', 'Go from Python basics to clean object-oriented design, file handling, data processing, and CLI/automation utilities. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['No prior programming experience required']::text[], 50, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Core Syntax, Control Flow & Functions', 'Develop strong algorithmic thinking with variables, loops, functions, and clean error handling.', 1, array['Write modular functions with type hints and docstrings', 'Handle exceptions cleanly instead of crashing on bad input']::text[], 'Write clean functions from scratch without relying on memorised snippets.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Data Structures: Lists, Dicts, Sets & Tuples', 'Choose the right data structure based on lookup speed and mutability.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Index student records by ID in a dictionary for O(1) lookup.', 'Deduplicate and group CSV rows using collections.defaultdict.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Python Official Tutorial', 'documentation', 'https://docs.python.org/3/tutorial/datastructures.html', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Data Structures: Lists, Dicts, Sets & Tuples — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'File Handling, CSV/JSON & Pathlib', 'Read, validate, transform, and safely write structured files.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Parse a messy JSON export and generate a clean summary report.', 'Build a script that validates missing columns in a CSV file.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Python pathlib & json Docs', 'documentation', 'https://docs.python.org/3/library/pathlib.html', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'File Handling, CSV/JSON & Pathlib — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Build a Robust CLI Scientific & Expense Calculator', 'Develop strong algorithmic thinking with variables, loops, functions, and clean error handling.', 'Create a menu-driven Python calculator supporting history logging, unit conversion, and input validation.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Modularity, Testing & Automation', 'Structure multi-file Python packages, write unit tests, and automate repetitive tasks.', 2, array['Write pytest unit tests covering normal and edge cases', 'Organise reusable modules inside virtual environments']::text[], 'Ready to contribute to real Python backend or data scripts.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Unit Testing with pytest & Virtual Environments', 'Isolate dependencies and verify correctness automatically.', 'Applied Fluency.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Write parameterised tests for date normalisers and currency parsers.', 'Achieve 100% pass across 8 edge-case tests you author.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'pytest Documentation', 'documentation', 'https://docs.pytest.org/en/stable/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Unit Testing with pytest & Virtual Environments — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Build a Dataset Cleaner & Automated Report Generator', 'Structure multi-file Python packages, write unit tests, and automate repetitive tasks.', 'Write a Python tool that ingests raw CSV files, cleans whitespace/dates, computes summary metrics, and passes a pytest suite.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'End-to-End Python Data Processing & Automation CLI', 'Build a documented, tested Python application that ingests multi-format records, validates anomalies, exports formatted reports, and logs execution diagnostics.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: Java programming — Complete Practical Roadmap
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('java-programming', 'Java programming — Complete Practical Roadmap', 'Java programming', 'Structured, hands-on Java programming pathway taking you from foundational concepts to verifiable real-world deliverables.', 'Structured, hands-on Java programming pathway taking you from foundational concepts to verifiable real-world deliverables. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Consistent daily study commitment', 'Willingness to practise through real exercises']::text[], 45, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Core Foundations of Java programming', 'Establish mental models, terminology, tooling, and disciplined habits in Java programming.', 1, array['Understand core principles and standard workflows in Java programming', 'Complete foundational exercises without copying blindly']::text[], 'Concept clarity + independent small-scale execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Core Concepts & Tooling Setup in Java programming', 'Set up your workspace, learn essential vocabulary, and explore real industry outputs.', 'Foundational Fluency.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Walk through a complete starter example in Java programming step by step.', 'Reproduce the starter workflow independently and log 3 key takeaways in Study Studio.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Java programming Reference Overview', 'documentation', 'https://developer.mozilla.org/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Core Concepts & Tooling Setup in Java programming — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Structured Practice & Quality Standards', 'Learn how professionals structure, review, and troubleshoot Java programming work.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Compare a weak beginner output against a clean, structured solution.', 'Complete a mini diagnostic exercise and ask Lyca to critique your approach.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Study Studio Practice', 'documentation', '/study-studio', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Structured Practice & Quality Standards — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Java programming Foundation Practical Task', 'Establish mental models, terminology, tooling, and disciplined habits in Java programming.', 'Apply Module 1 concepts in Java programming to produce a clean, documented starter artifact and explain your choices.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Applied Java programming Execution & Review', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 2, array['Execute multi-step Java programming tasks under realistic constraints', 'Present and defend your work clearly for peer and mentor review']::text[], 'Portfolio-ready execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Real-World Workflow & Troubleshooting', 'Handle common edge cases, revisions, and quality checklists in Java programming.', 'Applied Readiness.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Resolve a realistic broken or incomplete brief from requirements to final export.', 'Submit your module artifact for AI preliminary review and human verification.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Assessments Guide', 'documentation', '/assessments', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Real-World Workflow & Troubleshooting — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Java programming Applied Module Deliverable', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 'Build an end-to-end module deliverable in Java programming with screenshots, repository or asset links, and a written reflection.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'Java programming Capstone Final Project', 'Synthesise everything learned in Java programming into an original, documented capstone project demonstrating practical competence, problem-solving, and presentation clarity.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: C programming — Complete Practical Roadmap
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('c-programming', 'C programming — Complete Practical Roadmap', 'C programming', 'Structured, hands-on C programming pathway taking you from foundational concepts to verifiable real-world deliverables.', 'Structured, hands-on C programming pathway taking you from foundational concepts to verifiable real-world deliverables. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Consistent daily study commitment', 'Willingness to practise through real exercises']::text[], 45, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Core Foundations of C programming', 'Establish mental models, terminology, tooling, and disciplined habits in C programming.', 1, array['Understand core principles and standard workflows in C programming', 'Complete foundational exercises without copying blindly']::text[], 'Concept clarity + independent small-scale execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Core Concepts & Tooling Setup in C programming', 'Set up your workspace, learn essential vocabulary, and explore real industry outputs.', 'Foundational Fluency.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Walk through a complete starter example in C programming step by step.', 'Reproduce the starter workflow independently and log 3 key takeaways in Study Studio.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'C programming Reference Overview', 'documentation', 'https://developer.mozilla.org/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Core Concepts & Tooling Setup in C programming — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Structured Practice & Quality Standards', 'Learn how professionals structure, review, and troubleshoot C programming work.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Compare a weak beginner output against a clean, structured solution.', 'Complete a mini diagnostic exercise and ask Lyca to critique your approach.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Study Studio Practice', 'documentation', '/study-studio', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Structured Practice & Quality Standards — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'C programming Foundation Practical Task', 'Establish mental models, terminology, tooling, and disciplined habits in C programming.', 'Apply Module 1 concepts in C programming to produce a clean, documented starter artifact and explain your choices.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Applied C programming Execution & Review', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 2, array['Execute multi-step C programming tasks under realistic constraints', 'Present and defend your work clearly for peer and mentor review']::text[], 'Portfolio-ready execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Real-World Workflow & Troubleshooting', 'Handle common edge cases, revisions, and quality checklists in C programming.', 'Applied Readiness.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Resolve a realistic broken or incomplete brief from requirements to final export.', 'Submit your module artifact for AI preliminary review and human verification.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Assessments Guide', 'documentation', '/assessments', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Real-World Workflow & Troubleshooting — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'C programming Applied Module Deliverable', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 'Build an end-to-end module deliverable in C programming with screenshots, repository or asset links, and a written reflection.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'C programming Capstone Final Project', 'Synthesise everything learned in C programming into an original, documented capstone project demonstrating practical competence, problem-solving, and presentation clarity.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: C++ programming — Complete Practical Roadmap
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('cplusplus-programming', 'C++ programming — Complete Practical Roadmap', 'C++ programming', 'Structured, hands-on C++ programming pathway taking you from foundational concepts to verifiable real-world deliverables.', 'Structured, hands-on C++ programming pathway taking you from foundational concepts to verifiable real-world deliverables. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Consistent daily study commitment', 'Willingness to practise through real exercises']::text[], 45, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Core Foundations of C++ programming', 'Establish mental models, terminology, tooling, and disciplined habits in C++ programming.', 1, array['Understand core principles and standard workflows in C++ programming', 'Complete foundational exercises without copying blindly']::text[], 'Concept clarity + independent small-scale execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Core Concepts & Tooling Setup in C++ programming', 'Set up your workspace, learn essential vocabulary, and explore real industry outputs.', 'Foundational Fluency.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Walk through a complete starter example in C++ programming step by step.', 'Reproduce the starter workflow independently and log 3 key takeaways in Study Studio.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'C++ programming Reference Overview', 'documentation', 'https://developer.mozilla.org/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Core Concepts & Tooling Setup in C++ programming — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Structured Practice & Quality Standards', 'Learn how professionals structure, review, and troubleshoot C++ programming work.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Compare a weak beginner output against a clean, structured solution.', 'Complete a mini diagnostic exercise and ask Lyca to critique your approach.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Study Studio Practice', 'documentation', '/study-studio', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Structured Practice & Quality Standards — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'C++ programming Foundation Practical Task', 'Establish mental models, terminology, tooling, and disciplined habits in C++ programming.', 'Apply Module 1 concepts in C++ programming to produce a clean, documented starter artifact and explain your choices.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Applied C++ programming Execution & Review', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 2, array['Execute multi-step C++ programming tasks under realistic constraints', 'Present and defend your work clearly for peer and mentor review']::text[], 'Portfolio-ready execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Real-World Workflow & Troubleshooting', 'Handle common edge cases, revisions, and quality checklists in C++ programming.', 'Applied Readiness.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Resolve a realistic broken or incomplete brief from requirements to final export.', 'Submit your module artifact for AI preliminary review and human verification.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Assessments Guide', 'documentation', '/assessments', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Real-World Workflow & Troubleshooting — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'C++ programming Applied Module Deliverable', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 'Build an end-to-end module deliverable in C++ programming with screenshots, repository or asset links, and a written reflection.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'C++ programming Capstone Final Project', 'Synthesise everything learned in C++ programming into an original, documented capstone project demonstrating practical competence, problem-solving, and presentation clarity.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: Data Analytics: SQL, Python & Decision Dashboards
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('data-analytics', 'Data Analytics: SQL, Python & Decision Dashboards', 'Data analytics', 'Turn raw, messy datasets into trustworthy analyses, KPI dashboards, and clear stakeholder recommendations.', 'Turn raw, messy datasets into trustworthy analyses, KPI dashboards, and clear stakeholder recommendations. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Basic spreadsheet comfort']::text[], 55, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Data Cleaning & Exploratory Analysis', 'Diagnose missing values, duplicates, outliers, and schema inconsistencies.', 1, array['Clean multi-table datasets reproducibly in SQL and Python (pandas)', 'Compute cohort, retention, and variance metrics accurately']::text[], 'Never trust raw averages without checking distributions and nulls.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'SQL Aggregations, Joins & Window Functions', 'Use GROUP BY, CTEs, ROW_NUMBER, and running totals for real reporting.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Calculate monthly active learner retention using SQL CTEs.', 'Write a query identifying top 3 skills per region without sub-select bugs.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'PostgreSQL Window Functions', 'documentation', 'https://www.postgresql.org/docs/current/tutorial-window.html', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'SQL Aggregations, Joins & Window Functions — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Clean & Analyse an E-Commerce Operations Dataset', 'Diagnose missing values, duplicates, outliers, and schema inconsistencies.', 'Produce a documented cleaning log, summary tables, and 4 meaningful visualisations answering business questions.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'End-to-End Business Intelligence & Insight Report', 'Clean a real dataset, build interactive KPI visualisations, validate statistical findings, and record a 3-minute executive walkthrough.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: Data science — Complete Practical Roadmap
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('data-science', 'Data science — Complete Practical Roadmap', 'Data science', 'Structured, hands-on Data science pathway taking you from foundational concepts to verifiable real-world deliverables.', 'Structured, hands-on Data science pathway taking you from foundational concepts to verifiable real-world deliverables. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Consistent daily study commitment', 'Willingness to practise through real exercises']::text[], 45, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Core Foundations of Data science', 'Establish mental models, terminology, tooling, and disciplined habits in Data science.', 1, array['Understand core principles and standard workflows in Data science', 'Complete foundational exercises without copying blindly']::text[], 'Concept clarity + independent small-scale execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Core Concepts & Tooling Setup in Data science', 'Set up your workspace, learn essential vocabulary, and explore real industry outputs.', 'Foundational Fluency.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Walk through a complete starter example in Data science step by step.', 'Reproduce the starter workflow independently and log 3 key takeaways in Study Studio.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Data science Reference Overview', 'documentation', 'https://developer.mozilla.org/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Core Concepts & Tooling Setup in Data science — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Structured Practice & Quality Standards', 'Learn how professionals structure, review, and troubleshoot Data science work.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Compare a weak beginner output against a clean, structured solution.', 'Complete a mini diagnostic exercise and ask Lyca to critique your approach.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Study Studio Practice', 'documentation', '/study-studio', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Structured Practice & Quality Standards — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Data science Foundation Practical Task', 'Establish mental models, terminology, tooling, and disciplined habits in Data science.', 'Apply Module 1 concepts in Data science to produce a clean, documented starter artifact and explain your choices.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Applied Data science Execution & Review', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 2, array['Execute multi-step Data science tasks under realistic constraints', 'Present and defend your work clearly for peer and mentor review']::text[], 'Portfolio-ready execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Real-World Workflow & Troubleshooting', 'Handle common edge cases, revisions, and quality checklists in Data science.', 'Applied Readiness.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Resolve a realistic broken or incomplete brief from requirements to final export.', 'Submit your module artifact for AI preliminary review and human verification.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Assessments Guide', 'documentation', '/assessments', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Real-World Workflow & Troubleshooting — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Data science Applied Module Deliverable', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 'Build an end-to-end module deliverable in Data science with screenshots, repository or asset links, and a written reflection.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'Data science Capstone Final Project', 'Synthesise everything learned in Data science into an original, documented capstone project demonstrating practical competence, problem-solving, and presentation clarity.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: Artificial intelligence — Complete Practical Roadmap
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('artificial-intelligence', 'Artificial intelligence — Complete Practical Roadmap', 'Artificial intelligence', 'Structured, hands-on Artificial intelligence pathway taking you from foundational concepts to verifiable real-world deliverables.', 'Structured, hands-on Artificial intelligence pathway taking you from foundational concepts to verifiable real-world deliverables. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Consistent daily study commitment', 'Willingness to practise through real exercises']::text[], 45, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Core Foundations of Artificial intelligence', 'Establish mental models, terminology, tooling, and disciplined habits in Artificial intelligence.', 1, array['Understand core principles and standard workflows in Artificial intelligence', 'Complete foundational exercises without copying blindly']::text[], 'Concept clarity + independent small-scale execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Core Concepts & Tooling Setup in Artificial intelligence', 'Set up your workspace, learn essential vocabulary, and explore real industry outputs.', 'Foundational Fluency.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Walk through a complete starter example in Artificial intelligence step by step.', 'Reproduce the starter workflow independently and log 3 key takeaways in Study Studio.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Artificial intelligence Reference Overview', 'documentation', 'https://developer.mozilla.org/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Core Concepts & Tooling Setup in Artificial intelligence — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Structured Practice & Quality Standards', 'Learn how professionals structure, review, and troubleshoot Artificial intelligence work.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Compare a weak beginner output against a clean, structured solution.', 'Complete a mini diagnostic exercise and ask Lyca to critique your approach.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Study Studio Practice', 'documentation', '/study-studio', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Structured Practice & Quality Standards — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Artificial intelligence Foundation Practical Task', 'Establish mental models, terminology, tooling, and disciplined habits in Artificial intelligence.', 'Apply Module 1 concepts in Artificial intelligence to produce a clean, documented starter artifact and explain your choices.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Applied Artificial intelligence Execution & Review', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 2, array['Execute multi-step Artificial intelligence tasks under realistic constraints', 'Present and defend your work clearly for peer and mentor review']::text[], 'Portfolio-ready execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Real-World Workflow & Troubleshooting', 'Handle common edge cases, revisions, and quality checklists in Artificial intelligence.', 'Applied Readiness.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Resolve a realistic broken or incomplete brief from requirements to final export.', 'Submit your module artifact for AI preliminary review and human verification.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Assessments Guide', 'documentation', '/assessments', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Real-World Workflow & Troubleshooting — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Artificial intelligence Applied Module Deliverable', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 'Build an end-to-end module deliverable in Artificial intelligence with screenshots, repository or asset links, and a written reflection.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'Artificial intelligence Capstone Final Project', 'Synthesise everything learned in Artificial intelligence into an original, documented capstone project demonstrating practical competence, problem-solving, and presentation clarity.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: Machine learning — Complete Practical Roadmap
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('machine-learning', 'Machine learning — Complete Practical Roadmap', 'Machine learning', 'Structured, hands-on Machine learning pathway taking you from foundational concepts to verifiable real-world deliverables.', 'Structured, hands-on Machine learning pathway taking you from foundational concepts to verifiable real-world deliverables. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Consistent daily study commitment', 'Willingness to practise through real exercises']::text[], 45, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Core Foundations of Machine learning', 'Establish mental models, terminology, tooling, and disciplined habits in Machine learning.', 1, array['Understand core principles and standard workflows in Machine learning', 'Complete foundational exercises without copying blindly']::text[], 'Concept clarity + independent small-scale execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Core Concepts & Tooling Setup in Machine learning', 'Set up your workspace, learn essential vocabulary, and explore real industry outputs.', 'Foundational Fluency.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Walk through a complete starter example in Machine learning step by step.', 'Reproduce the starter workflow independently and log 3 key takeaways in Study Studio.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Machine learning Reference Overview', 'documentation', 'https://developer.mozilla.org/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Core Concepts & Tooling Setup in Machine learning — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Structured Practice & Quality Standards', 'Learn how professionals structure, review, and troubleshoot Machine learning work.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Compare a weak beginner output against a clean, structured solution.', 'Complete a mini diagnostic exercise and ask Lyca to critique your approach.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Study Studio Practice', 'documentation', '/study-studio', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Structured Practice & Quality Standards — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Machine learning Foundation Practical Task', 'Establish mental models, terminology, tooling, and disciplined habits in Machine learning.', 'Apply Module 1 concepts in Machine learning to produce a clean, documented starter artifact and explain your choices.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Applied Machine learning Execution & Review', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 2, array['Execute multi-step Machine learning tasks under realistic constraints', 'Present and defend your work clearly for peer and mentor review']::text[], 'Portfolio-ready execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Real-World Workflow & Troubleshooting', 'Handle common edge cases, revisions, and quality checklists in Machine learning.', 'Applied Readiness.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Resolve a realistic broken or incomplete brief from requirements to final export.', 'Submit your module artifact for AI preliminary review and human verification.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Assessments Guide', 'documentation', '/assessments', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Real-World Workflow & Troubleshooting — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Machine learning Applied Module Deliverable', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 'Build an end-to-end module deliverable in Machine learning with screenshots, repository or asset links, and a written reflection.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'Machine learning Capstone Final Project', 'Synthesise everything learned in Machine learning into an original, documented capstone project demonstrating practical competence, problem-solving, and presentation clarity.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: Deep learning — Complete Practical Roadmap
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('deep-learning', 'Deep learning — Complete Practical Roadmap', 'Deep learning', 'Structured, hands-on Deep learning pathway taking you from foundational concepts to verifiable real-world deliverables.', 'Structured, hands-on Deep learning pathway taking you from foundational concepts to verifiable real-world deliverables. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Consistent daily study commitment', 'Willingness to practise through real exercises']::text[], 45, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Core Foundations of Deep learning', 'Establish mental models, terminology, tooling, and disciplined habits in Deep learning.', 1, array['Understand core principles and standard workflows in Deep learning', 'Complete foundational exercises without copying blindly']::text[], 'Concept clarity + independent small-scale execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Core Concepts & Tooling Setup in Deep learning', 'Set up your workspace, learn essential vocabulary, and explore real industry outputs.', 'Foundational Fluency.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Walk through a complete starter example in Deep learning step by step.', 'Reproduce the starter workflow independently and log 3 key takeaways in Study Studio.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Deep learning Reference Overview', 'documentation', 'https://developer.mozilla.org/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Core Concepts & Tooling Setup in Deep learning — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Structured Practice & Quality Standards', 'Learn how professionals structure, review, and troubleshoot Deep learning work.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Compare a weak beginner output against a clean, structured solution.', 'Complete a mini diagnostic exercise and ask Lyca to critique your approach.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Study Studio Practice', 'documentation', '/study-studio', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Structured Practice & Quality Standards — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Deep learning Foundation Practical Task', 'Establish mental models, terminology, tooling, and disciplined habits in Deep learning.', 'Apply Module 1 concepts in Deep learning to produce a clean, documented starter artifact and explain your choices.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Applied Deep learning Execution & Review', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 2, array['Execute multi-step Deep learning tasks under realistic constraints', 'Present and defend your work clearly for peer and mentor review']::text[], 'Portfolio-ready execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Real-World Workflow & Troubleshooting', 'Handle common edge cases, revisions, and quality checklists in Deep learning.', 'Applied Readiness.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Resolve a realistic broken or incomplete brief from requirements to final export.', 'Submit your module artifact for AI preliminary review and human verification.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Assessments Guide', 'documentation', '/assessments', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Real-World Workflow & Troubleshooting — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Deep learning Applied Module Deliverable', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 'Build an end-to-end module deliverable in Deep learning with screenshots, repository or asset links, and a written reflection.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'Deep learning Capstone Final Project', 'Synthesise everything learned in Deep learning into an original, documented capstone project demonstrating practical competence, problem-solving, and presentation clarity.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: Generative AI, Prompt Engineering & RAG Systems
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('generative-ai', 'Generative AI, Prompt Engineering & RAG Systems', 'Generative AI', 'Design reliable LLM applications, retrieval-augmented generation (RAG) pipelines, structured outputs, and safety guardrails.', 'Design reliable LLM applications, retrieval-augmented generation (RAG) pipelines, structured outputs, and safety guardrails. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Python or JavaScript basics', 'Understanding of HTTP APIs']::text[], 60, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Structured Prompting & Server-Side AI Integration', 'Build deterministic JSON outputs, system guardrails, and usage metering.', 1, array['Separate system instructions from untrusted user documents', 'Handle rate limits, token budgets, and fallback states gracefully']::text[], 'Production engineering over prompt tricks.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Chunking, Retrieval & Grounded Answers (RAG)', 'Reduce hallucinations by citing retrieved source passages.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Chunk uploaded lecture notes into overlapping segments and cite matching paragraphs.', 'Evaluate 5 edge-case questions where the answer is NOT in the document.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Google Gemini API Docs', 'documentation', 'https://ai.google.dev/gemini-api/docs', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Chunking, Retrieval & Grounded Answers (RAG) — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Build a Document Summariser & Flashcard Extractor', 'Build deterministic JSON outputs, system guardrails, and usage metering.', 'Create a server-side endpoint that accepts study notes, validates file length, extracts key concepts + quiz questions, and handles unconfigured keys safely.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'Domain-Grounded AI Study & Documentation Copilot', 'Design, test, and document an AI assistant with strict server-side key handling, usage quotas, structured JSON outputs, and clear citation grounding.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: SQL and databases — Complete Practical Roadmap
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('sql-and-databases', 'SQL and databases — Complete Practical Roadmap', 'SQL and databases', 'Structured, hands-on SQL and databases pathway taking you from foundational concepts to verifiable real-world deliverables.', 'Structured, hands-on SQL and databases pathway taking you from foundational concepts to verifiable real-world deliverables. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Consistent daily study commitment', 'Willingness to practise through real exercises']::text[], 45, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Core Foundations of SQL and databases', 'Establish mental models, terminology, tooling, and disciplined habits in SQL and databases.', 1, array['Understand core principles and standard workflows in SQL and databases', 'Complete foundational exercises without copying blindly']::text[], 'Concept clarity + independent small-scale execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Core Concepts & Tooling Setup in SQL and databases', 'Set up your workspace, learn essential vocabulary, and explore real industry outputs.', 'Foundational Fluency.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Walk through a complete starter example in SQL and databases step by step.', 'Reproduce the starter workflow independently and log 3 key takeaways in Study Studio.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'SQL and databases Reference Overview', 'documentation', 'https://developer.mozilla.org/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Core Concepts & Tooling Setup in SQL and databases — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Structured Practice & Quality Standards', 'Learn how professionals structure, review, and troubleshoot SQL and databases work.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Compare a weak beginner output against a clean, structured solution.', 'Complete a mini diagnostic exercise and ask Lyca to critique your approach.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Study Studio Practice', 'documentation', '/study-studio', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Structured Practice & Quality Standards — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'SQL and databases Foundation Practical Task', 'Establish mental models, terminology, tooling, and disciplined habits in SQL and databases.', 'Apply Module 1 concepts in SQL and databases to produce a clean, documented starter artifact and explain your choices.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Applied SQL and databases Execution & Review', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 2, array['Execute multi-step SQL and databases tasks under realistic constraints', 'Present and defend your work clearly for peer and mentor review']::text[], 'Portfolio-ready execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Real-World Workflow & Troubleshooting', 'Handle common edge cases, revisions, and quality checklists in SQL and databases.', 'Applied Readiness.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Resolve a realistic broken or incomplete brief from requirements to final export.', 'Submit your module artifact for AI preliminary review and human verification.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Assessments Guide', 'documentation', '/assessments', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Real-World Workflow & Troubleshooting — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'SQL and databases Applied Module Deliverable', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 'Build an end-to-end module deliverable in SQL and databases with screenshots, repository or asset links, and a written reflection.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'SQL and databases Capstone Final Project', 'Synthesise everything learned in SQL and databases into an original, documented capstone project demonstrating practical competence, problem-solving, and presentation clarity.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: Cloud computing — Complete Practical Roadmap
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('cloud-computing', 'Cloud computing — Complete Practical Roadmap', 'Cloud computing', 'Structured, hands-on Cloud computing pathway taking you from foundational concepts to verifiable real-world deliverables.', 'Structured, hands-on Cloud computing pathway taking you from foundational concepts to verifiable real-world deliverables. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Consistent daily study commitment', 'Willingness to practise through real exercises']::text[], 45, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Core Foundations of Cloud computing', 'Establish mental models, terminology, tooling, and disciplined habits in Cloud computing.', 1, array['Understand core principles and standard workflows in Cloud computing', 'Complete foundational exercises without copying blindly']::text[], 'Concept clarity + independent small-scale execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Core Concepts & Tooling Setup in Cloud computing', 'Set up your workspace, learn essential vocabulary, and explore real industry outputs.', 'Foundational Fluency.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Walk through a complete starter example in Cloud computing step by step.', 'Reproduce the starter workflow independently and log 3 key takeaways in Study Studio.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Cloud computing Reference Overview', 'documentation', 'https://developer.mozilla.org/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Core Concepts & Tooling Setup in Cloud computing — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Structured Practice & Quality Standards', 'Learn how professionals structure, review, and troubleshoot Cloud computing work.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Compare a weak beginner output against a clean, structured solution.', 'Complete a mini diagnostic exercise and ask Lyca to critique your approach.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Study Studio Practice', 'documentation', '/study-studio', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Structured Practice & Quality Standards — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Cloud computing Foundation Practical Task', 'Establish mental models, terminology, tooling, and disciplined habits in Cloud computing.', 'Apply Module 1 concepts in Cloud computing to produce a clean, documented starter artifact and explain your choices.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Applied Cloud computing Execution & Review', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 2, array['Execute multi-step Cloud computing tasks under realistic constraints', 'Present and defend your work clearly for peer and mentor review']::text[], 'Portfolio-ready execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Real-World Workflow & Troubleshooting', 'Handle common edge cases, revisions, and quality checklists in Cloud computing.', 'Applied Readiness.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Resolve a realistic broken or incomplete brief from requirements to final export.', 'Submit your module artifact for AI preliminary review and human verification.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Assessments Guide', 'documentation', '/assessments', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Real-World Workflow & Troubleshooting — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Cloud computing Applied Module Deliverable', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 'Build an end-to-end module deliverable in Cloud computing with screenshots, repository or asset links, and a written reflection.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'Cloud computing Capstone Final Project', 'Synthesise everything learned in Cloud computing into an original, documented capstone project demonstrating practical competence, problem-solving, and presentation clarity.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: Cybersecurity — Complete Practical Roadmap
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('cybersecurity', 'Cybersecurity — Complete Practical Roadmap', 'Cybersecurity', 'Structured, hands-on Cybersecurity pathway taking you from foundational concepts to verifiable real-world deliverables.', 'Structured, hands-on Cybersecurity pathway taking you from foundational concepts to verifiable real-world deliverables. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Consistent daily study commitment', 'Willingness to practise through real exercises']::text[], 45, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Core Foundations of Cybersecurity', 'Establish mental models, terminology, tooling, and disciplined habits in Cybersecurity.', 1, array['Understand core principles and standard workflows in Cybersecurity', 'Complete foundational exercises without copying blindly']::text[], 'Concept clarity + independent small-scale execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Core Concepts & Tooling Setup in Cybersecurity', 'Set up your workspace, learn essential vocabulary, and explore real industry outputs.', 'Foundational Fluency.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Walk through a complete starter example in Cybersecurity step by step.', 'Reproduce the starter workflow independently and log 3 key takeaways in Study Studio.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Cybersecurity Reference Overview', 'documentation', 'https://developer.mozilla.org/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Core Concepts & Tooling Setup in Cybersecurity — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Structured Practice & Quality Standards', 'Learn how professionals structure, review, and troubleshoot Cybersecurity work.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Compare a weak beginner output against a clean, structured solution.', 'Complete a mini diagnostic exercise and ask Lyca to critique your approach.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Study Studio Practice', 'documentation', '/study-studio', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Structured Practice & Quality Standards — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Cybersecurity Foundation Practical Task', 'Establish mental models, terminology, tooling, and disciplined habits in Cybersecurity.', 'Apply Module 1 concepts in Cybersecurity to produce a clean, documented starter artifact and explain your choices.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Applied Cybersecurity Execution & Review', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 2, array['Execute multi-step Cybersecurity tasks under realistic constraints', 'Present and defend your work clearly for peer and mentor review']::text[], 'Portfolio-ready execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Real-World Workflow & Troubleshooting', 'Handle common edge cases, revisions, and quality checklists in Cybersecurity.', 'Applied Readiness.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Resolve a realistic broken or incomplete brief from requirements to final export.', 'Submit your module artifact for AI preliminary review and human verification.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Assessments Guide', 'documentation', '/assessments', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Real-World Workflow & Troubleshooting — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Cybersecurity Applied Module Deliverable', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 'Build an end-to-end module deliverable in Cybersecurity with screenshots, repository or asset links, and a written reflection.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'Cybersecurity Capstone Final Project', 'Synthesise everything learned in Cybersecurity into an original, documented capstone project demonstrating practical competence, problem-solving, and presentation clarity.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: UI/UX Product Design & Design Systems
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('ui-ux', 'UI/UX Product Design & Design Systems', 'UI/UX', 'Learn user research, information architecture, wireframing, accessible UI systems, and interactive prototyping.', 'Learn user research, information architecture, wireframing, accessible UI systems, and interactive prototyping. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Visual curiosity and empathy for users']::text[], 50, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: User Flows, Wireframes & Visual Hierarchy', 'Solve real usability problems before choosing colours or fonts.', 1, array['Map clear user journeys and edge states (empty, error, loading)', 'Design accessible contrast, spacing, and mobile touch targets']::text[], 'Every screen decision must trace back to a user task.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Information Architecture & WCAG Accessibility', 'Design legible interfaces with 4.5:1 text contrast and 48px mobile tap targets.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Audit an onboarding form for cognitive load and error clarity.', 'Redesign a cluttered dashboard into 3 clear priority zones.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'WCAG Quick Reference', 'documentation', 'https://www.w3.org/WAI/WCAG22/quickref/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Information Architecture & WCAG Accessibility — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Design Wireframes & High-Fidelity Landing + Dashboard Flow', 'Solve real usability problems before choosing colours or fonts.', 'Deliver low-fidelity wireframes, a reusable colour/type token sheet, and an interactive mobile + desktop prototype.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'Complete Product UX Case Study & Interactive Prototype', 'Conduct user discovery, map flows, design responsive desktop/mobile screens with a cohesive design system, and document usability testing insights.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: Graphic design — Complete Practical Roadmap
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('graphic-design', 'Graphic design — Complete Practical Roadmap', 'Graphic design', 'Structured, hands-on Graphic design pathway taking you from foundational concepts to verifiable real-world deliverables.', 'Structured, hands-on Graphic design pathway taking you from foundational concepts to verifiable real-world deliverables. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Consistent daily study commitment', 'Willingness to practise through real exercises']::text[], 45, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Core Foundations of Graphic design', 'Establish mental models, terminology, tooling, and disciplined habits in Graphic design.', 1, array['Understand core principles and standard workflows in Graphic design', 'Complete foundational exercises without copying blindly']::text[], 'Concept clarity + independent small-scale execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Core Concepts & Tooling Setup in Graphic design', 'Set up your workspace, learn essential vocabulary, and explore real industry outputs.', 'Foundational Fluency.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Walk through a complete starter example in Graphic design step by step.', 'Reproduce the starter workflow independently and log 3 key takeaways in Study Studio.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Graphic design Reference Overview', 'documentation', 'https://developer.mozilla.org/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Core Concepts & Tooling Setup in Graphic design — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Structured Practice & Quality Standards', 'Learn how professionals structure, review, and troubleshoot Graphic design work.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Compare a weak beginner output against a clean, structured solution.', 'Complete a mini diagnostic exercise and ask Lyca to critique your approach.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Study Studio Practice', 'documentation', '/study-studio', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Structured Practice & Quality Standards — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Graphic design Foundation Practical Task', 'Establish mental models, terminology, tooling, and disciplined habits in Graphic design.', 'Apply Module 1 concepts in Graphic design to produce a clean, documented starter artifact and explain your choices.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Applied Graphic design Execution & Review', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 2, array['Execute multi-step Graphic design tasks under realistic constraints', 'Present and defend your work clearly for peer and mentor review']::text[], 'Portfolio-ready execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Real-World Workflow & Troubleshooting', 'Handle common edge cases, revisions, and quality checklists in Graphic design.', 'Applied Readiness.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Resolve a realistic broken or incomplete brief from requirements to final export.', 'Submit your module artifact for AI preliminary review and human verification.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Assessments Guide', 'documentation', '/assessments', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Real-World Workflow & Troubleshooting — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Graphic design Applied Module Deliverable', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 'Build an end-to-end module deliverable in Graphic design with screenshots, repository or asset links, and a written reflection.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'Graphic design Capstone Final Project', 'Synthesise everything learned in Graphic design into an original, documented capstone project demonstrating practical competence, problem-solving, and presentation clarity.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: Video editing — Complete Practical Roadmap
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('video-editing', 'Video editing — Complete Practical Roadmap', 'Video editing', 'Structured, hands-on Video editing pathway taking you from foundational concepts to verifiable real-world deliverables.', 'Structured, hands-on Video editing pathway taking you from foundational concepts to verifiable real-world deliverables. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Consistent daily study commitment', 'Willingness to practise through real exercises']::text[], 45, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Core Foundations of Video editing', 'Establish mental models, terminology, tooling, and disciplined habits in Video editing.', 1, array['Understand core principles and standard workflows in Video editing', 'Complete foundational exercises without copying blindly']::text[], 'Concept clarity + independent small-scale execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Core Concepts & Tooling Setup in Video editing', 'Set up your workspace, learn essential vocabulary, and explore real industry outputs.', 'Foundational Fluency.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Walk through a complete starter example in Video editing step by step.', 'Reproduce the starter workflow independently and log 3 key takeaways in Study Studio.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Video editing Reference Overview', 'documentation', 'https://developer.mozilla.org/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Core Concepts & Tooling Setup in Video editing — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Structured Practice & Quality Standards', 'Learn how professionals structure, review, and troubleshoot Video editing work.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Compare a weak beginner output against a clean, structured solution.', 'Complete a mini diagnostic exercise and ask Lyca to critique your approach.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Study Studio Practice', 'documentation', '/study-studio', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Structured Practice & Quality Standards — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Video editing Foundation Practical Task', 'Establish mental models, terminology, tooling, and disciplined habits in Video editing.', 'Apply Module 1 concepts in Video editing to produce a clean, documented starter artifact and explain your choices.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Applied Video editing Execution & Review', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 2, array['Execute multi-step Video editing tasks under realistic constraints', 'Present and defend your work clearly for peer and mentor review']::text[], 'Portfolio-ready execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Real-World Workflow & Troubleshooting', 'Handle common edge cases, revisions, and quality checklists in Video editing.', 'Applied Readiness.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Resolve a realistic broken or incomplete brief from requirements to final export.', 'Submit your module artifact for AI preliminary review and human verification.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Assessments Guide', 'documentation', '/assessments', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Real-World Workflow & Troubleshooting — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Video editing Applied Module Deliverable', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 'Build an end-to-end module deliverable in Video editing with screenshots, repository or asset links, and a written reflection.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'Video editing Capstone Final Project', 'Synthesise everything learned in Video editing into an original, documented capstone project demonstrating practical competence, problem-solving, and presentation clarity.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: Content creation — Complete Practical Roadmap
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('content-creation', 'Content creation — Complete Practical Roadmap', 'Content creation', 'Structured, hands-on Content creation pathway taking you from foundational concepts to verifiable real-world deliverables.', 'Structured, hands-on Content creation pathway taking you from foundational concepts to verifiable real-world deliverables. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Consistent daily study commitment', 'Willingness to practise through real exercises']::text[], 45, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Core Foundations of Content creation', 'Establish mental models, terminology, tooling, and disciplined habits in Content creation.', 1, array['Understand core principles and standard workflows in Content creation', 'Complete foundational exercises without copying blindly']::text[], 'Concept clarity + independent small-scale execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Core Concepts & Tooling Setup in Content creation', 'Set up your workspace, learn essential vocabulary, and explore real industry outputs.', 'Foundational Fluency.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Walk through a complete starter example in Content creation step by step.', 'Reproduce the starter workflow independently and log 3 key takeaways in Study Studio.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Content creation Reference Overview', 'documentation', 'https://developer.mozilla.org/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Core Concepts & Tooling Setup in Content creation — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Structured Practice & Quality Standards', 'Learn how professionals structure, review, and troubleshoot Content creation work.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Compare a weak beginner output against a clean, structured solution.', 'Complete a mini diagnostic exercise and ask Lyca to critique your approach.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Study Studio Practice', 'documentation', '/study-studio', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Structured Practice & Quality Standards — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Content creation Foundation Practical Task', 'Establish mental models, terminology, tooling, and disciplined habits in Content creation.', 'Apply Module 1 concepts in Content creation to produce a clean, documented starter artifact and explain your choices.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Applied Content creation Execution & Review', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 2, array['Execute multi-step Content creation tasks under realistic constraints', 'Present and defend your work clearly for peer and mentor review']::text[], 'Portfolio-ready execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Real-World Workflow & Troubleshooting', 'Handle common edge cases, revisions, and quality checklists in Content creation.', 'Applied Readiness.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Resolve a realistic broken or incomplete brief from requirements to final export.', 'Submit your module artifact for AI preliminary review and human verification.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Assessments Guide', 'documentation', '/assessments', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Real-World Workflow & Troubleshooting — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Content creation Applied Module Deliverable', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 'Build an end-to-end module deliverable in Content creation with screenshots, repository or asset links, and a written reflection.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'Content creation Capstone Final Project', 'Synthesise everything learned in Content creation into an original, documented capstone project demonstrating practical competence, problem-solving, and presentation clarity.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: Digital marketing — Complete Practical Roadmap
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('digital-marketing', 'Digital marketing — Complete Practical Roadmap', 'Digital marketing', 'Structured, hands-on Digital marketing pathway taking you from foundational concepts to verifiable real-world deliverables.', 'Structured, hands-on Digital marketing pathway taking you from foundational concepts to verifiable real-world deliverables. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Consistent daily study commitment', 'Willingness to practise through real exercises']::text[], 45, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Core Foundations of Digital marketing', 'Establish mental models, terminology, tooling, and disciplined habits in Digital marketing.', 1, array['Understand core principles and standard workflows in Digital marketing', 'Complete foundational exercises without copying blindly']::text[], 'Concept clarity + independent small-scale execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Core Concepts & Tooling Setup in Digital marketing', 'Set up your workspace, learn essential vocabulary, and explore real industry outputs.', 'Foundational Fluency.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Walk through a complete starter example in Digital marketing step by step.', 'Reproduce the starter workflow independently and log 3 key takeaways in Study Studio.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Digital marketing Reference Overview', 'documentation', 'https://developer.mozilla.org/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Core Concepts & Tooling Setup in Digital marketing — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Structured Practice & Quality Standards', 'Learn how professionals structure, review, and troubleshoot Digital marketing work.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Compare a weak beginner output against a clean, structured solution.', 'Complete a mini diagnostic exercise and ask Lyca to critique your approach.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Study Studio Practice', 'documentation', '/study-studio', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Structured Practice & Quality Standards — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Digital marketing Foundation Practical Task', 'Establish mental models, terminology, tooling, and disciplined habits in Digital marketing.', 'Apply Module 1 concepts in Digital marketing to produce a clean, documented starter artifact and explain your choices.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Applied Digital marketing Execution & Review', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 2, array['Execute multi-step Digital marketing tasks under realistic constraints', 'Present and defend your work clearly for peer and mentor review']::text[], 'Portfolio-ready execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Real-World Workflow & Troubleshooting', 'Handle common edge cases, revisions, and quality checklists in Digital marketing.', 'Applied Readiness.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Resolve a realistic broken or incomplete brief from requirements to final export.', 'Submit your module artifact for AI preliminary review and human verification.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Assessments Guide', 'documentation', '/assessments', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Real-World Workflow & Troubleshooting — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Digital marketing Applied Module Deliverable', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 'Build an end-to-end module deliverable in Digital marketing with screenshots, repository or asset links, and a written reflection.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'Digital marketing Capstone Final Project', 'Synthesise everything learned in Digital marketing into an original, documented capstone project demonstrating practical competence, problem-solving, and presentation clarity.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: Software testing — Complete Practical Roadmap
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('software-testing', 'Software testing — Complete Practical Roadmap', 'Software testing', 'Structured, hands-on Software testing pathway taking you from foundational concepts to verifiable real-world deliverables.', 'Structured, hands-on Software testing pathway taking you from foundational concepts to verifiable real-world deliverables. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Consistent daily study commitment', 'Willingness to practise through real exercises']::text[], 45, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Core Foundations of Software testing', 'Establish mental models, terminology, tooling, and disciplined habits in Software testing.', 1, array['Understand core principles and standard workflows in Software testing', 'Complete foundational exercises without copying blindly']::text[], 'Concept clarity + independent small-scale execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Core Concepts & Tooling Setup in Software testing', 'Set up your workspace, learn essential vocabulary, and explore real industry outputs.', 'Foundational Fluency.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Walk through a complete starter example in Software testing step by step.', 'Reproduce the starter workflow independently and log 3 key takeaways in Study Studio.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Software testing Reference Overview', 'documentation', 'https://developer.mozilla.org/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Core Concepts & Tooling Setup in Software testing — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Structured Practice & Quality Standards', 'Learn how professionals structure, review, and troubleshoot Software testing work.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Compare a weak beginner output against a clean, structured solution.', 'Complete a mini diagnostic exercise and ask Lyca to critique your approach.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Study Studio Practice', 'documentation', '/study-studio', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Structured Practice & Quality Standards — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Software testing Foundation Practical Task', 'Establish mental models, terminology, tooling, and disciplined habits in Software testing.', 'Apply Module 1 concepts in Software testing to produce a clean, documented starter artifact and explain your choices.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Applied Software testing Execution & Review', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 2, array['Execute multi-step Software testing tasks under realistic constraints', 'Present and defend your work clearly for peer and mentor review']::text[], 'Portfolio-ready execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Real-World Workflow & Troubleshooting', 'Handle common edge cases, revisions, and quality checklists in Software testing.', 'Applied Readiness.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Resolve a realistic broken or incomplete brief from requirements to final export.', 'Submit your module artifact for AI preliminary review and human verification.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Assessments Guide', 'documentation', '/assessments', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Real-World Workflow & Troubleshooting — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Software testing Applied Module Deliverable', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 'Build an end-to-end module deliverable in Software testing with screenshots, repository or asset links, and a written reflection.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'Software testing Capstone Final Project', 'Synthesise everything learned in Software testing into an original, documented capstone project demonstrating practical competence, problem-solving, and presentation clarity.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  -- Learning Path: Technical writing — Complete Practical Roadmap
  insert into public.learning_paths (slug, title, category, description, introduction, prerequisites, estimated_hours, difficulty, is_published)
  values ('technical-writing', 'Technical writing — Complete Practical Roadmap', 'Technical writing', 'Structured, hands-on Technical writing pathway taking you from foundational concepts to verifiable real-world deliverables.', 'Structured, hands-on Technical writing pathway taking you from foundational concepts to verifiable real-world deliverables. This LYCANOR roadmap explains not only what to study, but how to study it with active recall, practical exercises, and verifiable deliverables.', array['Consistent daily study commitment', 'Willingness to practise through real exercises']::text[], 45, 'Beginner to Practical Readiness', true)
  on conflict (slug) do update set title = excluded.title, description = excluded.description, introduction = excluded.introduction
  returning id into v_path_id;
  delete from public.learning_modules where path_id = v_path_id;
  delete from public.assignments where path_id = v_path_id;
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 1: Core Foundations of Technical writing', 'Establish mental models, terminology, tooling, and disciplined habits in Technical writing.', 1, array['Understand core principles and standard workflows in Technical writing', 'Complete foundational exercises without copying blindly']::text[], 'Concept clarity + independent small-scale execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Core Concepts & Tooling Setup in Technical writing', 'Set up your workspace, learn essential vocabulary, and explore real industry outputs.', 'Foundational Fluency.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Walk through a complete starter example in Technical writing step by step.', 'Reproduce the starter workflow independently and log 3 key takeaways in Study Studio.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Technical writing Reference Overview', 'documentation', 'https://developer.mozilla.org/', true);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Core Concepts & Tooling Setup in Technical writing — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Structured Practice & Quality Standards', 'Learn how professionals structure, review, and troubleshoot Technical writing work.', 'Practical Mastery.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Compare a weak beginner output against a clean, structured solution.', 'Complete a mini diagnostic exercise and ask Lyca to critique your approach.', 45, 2)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Study Studio Practice', 'documentation', '/study-studio', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Structured Practice & Quality Standards — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Technical writing Foundation Practical Task', 'Establish mental models, terminology, tooling, and disciplined habits in Technical writing.', 'Apply Module 1 concepts in Technical writing to produce a clean, documented starter artifact and explain your choices.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.learning_modules (path_id, title, description, order_index, learning_objectives, depth_notes)
  values (v_path_id, 'Module 2: Applied Technical writing Execution & Review', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 2, array['Execute multi-step Technical writing tasks under realistic constraints', 'Present and defend your work clearly for peer and mentor review']::text[], 'Portfolio-ready execution.')
  returning id into v_mod_id;
  insert into public.learning_topics (module_id, title, summary, depth_level, study_methods, practical_examples, practice_exercises, estimated_minutes, order_index)
  values (v_mod_id, 'Real-World Workflow & Troubleshooting', 'Handle common edge cases, revisions, and quality checklists in Technical writing.', 'Applied Readiness.', array['Read official reference docs and write 5-line own-words summary', 'Build the guided practical example without copy-pasting', 'Complete the practice exercise and test edge cases']::text[], 'Resolve a realistic broken or incomplete brief from requirements to final export.', 'Submit your module artifact for AI preliminary review and human verification.', 45, 1)
  returning id into v_topic_id;
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'LYCANOR Assessments Guide', 'documentation', '/assessments', false);
  insert into public.learning_resources (path_id, module_id, topic_id, title, resource_type, url, is_external)
  values (v_path_id, v_mod_id, v_topic_id, 'Real-World Workflow & Troubleshooting — Study Studio Notes Prompt', 'exercise', '/study-studio', false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, v_mod_id, 'Technical writing Applied Module Deliverable', 'Combine multiple skills to solve realistic scenarios with documentation and quality checks.', 'Build an end-to-end module deliverable in Technical writing with screenshots, repository or asset links, and a written reflection.', '["Technical accuracy & conceptual clarity","Working functionality & edge-case handling","Code / design cleanliness & structure","Documentation & explanation quality"]'::jsonb, false);
  insert into public.assignments (path_id, module_id, title, description, instructions, evaluation_criteria, is_final_project)
  values (v_path_id, null, 'Technical writing Capstone Final Project', 'Synthesise everything learned in Technical writing into an original, documented capstone project demonstrating practical competence, problem-solving, and presentation clarity.', 'Public or shareable GitHub repository / portfolio artifact | Screenshots or exported visual evidence | Short demonstration video (up to 3 minutes) | Written technical & problem-solving reflection', '["Technical accuracy","Practical implementation","Functionality","Creativity","Problem-solving","Code or design quality","Presentation","Documentation"]'::jsonb, true);

  insert into public.platform_settings (key, value) values
    ('study_studio_config', '{"allowedFileTypes":["pdf","docx","txt","md"],"maxFileSizeMb":25,"dailyAiLimit":40,"lycaEnabled":true}'::jsonb),
    ('platform_policies', '{"minimumAge":16,"manualPartnerSelectionOnly":true,"publicMarketplaceDisabled":true}'::jsonb)
  on conflict (key) do nothing;
end $$;