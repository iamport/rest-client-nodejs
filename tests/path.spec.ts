import Customers from '../lib/request/Customers';
import Payments from '../lib/request/Payments';
import { StatusEnum, SortingEnum } from '../lib/enum';

test('encodes the ID while preserving the status and query', () => {
  const request = Payments.getByMerchantUid({
    merchant_uid: 'order.1/%?#',
    status: StatusEnum.PAID,
    sorting: SortingEnum.STARTED_ASC,
  });
  expect(request.url).toBe('/payments/find/order.1%2F%25%3F%23/paid');
  expect(request.params).toEqual({ sorting: SortingEnum.STARTED_ASC });
});

test('keeps customer IDs inside one segment and rejects dot segments', () => {
  expect(Customers.getBillingKey({ customer_uid: 'a/b' }).url).toBe('/subscribe/customers/a%2Fb');
  for (const customer_uid of ['', '.', '..']) {
    expect(() => Customers.deleteBillingKey({ customer_uid })).toThrow('Invalid path segment');
  }
});

test('omits an empty optional status while preserving the merchant ID', () => {
  const params = { merchant_uid: 'order/1', status: '' as StatusEnum, sorting: SortingEnum.STARTED_ASC, page: 2 };
  expect(Payments.getByMerchantUid(params).url).toBe('/payments/find/order%2F1');
  expect(Payments.getByMerchantUids(params).url).toBe('/payments/findAll/order%2F1');
});
