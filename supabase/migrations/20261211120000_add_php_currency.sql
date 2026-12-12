-- Adds the Philippine peso (PHP, 2 decimal places) to the supported
-- currencies. Frankfurter (ECB reference rates) publishes it. The list is
-- a check on the currency_code domain, so widening it changes no stored row.
alter domain expense_splitter.currency_code drop constraint currency_code_check;
alter domain expense_splitter.currency_code add constraint currency_code_check
  check (value in ('USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY', 'INR', 'MXN', 'PHP'));
