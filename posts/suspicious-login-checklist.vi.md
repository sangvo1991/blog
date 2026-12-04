---
title: Danh sách kiểm tra khi thấy một lần đăng nhập đáng ngờ
date: 2026-11-30
summary: Quy trình điều tra ngắn, kèm ví dụ được bảo vệ về cách ghi lại bằng chứng.
tags:
- cyber
- security
- test
encryption: partial
---

Một cảnh báo đăng nhập lạ là điểm bắt đầu, chưa phải kết luận. Trước khi đặt lại mọi thứ, hãy ghi chính xác nội dung cảnh báo và kiểm tra xem nó có khớp thiết bị quen thuộc hoặc chuyến đi hợp lệ không.

## Câu hỏi đầu tiên

1. **Tài khoản nào, lúc nào?** Ghi mã tài khoản, thời điểm chính xác, múi giờ và nguồn cảnh báo.
2. **Kết quả là gì?** Một phiên đăng nhập thành công khác với lần nhập sai mật khẩu.
3. **Sau đó có gì thay đổi?** Tìm thiết bị mới, phương thức khôi phục, quy tắc chuyển tiếp hoặc quyền truy cập ứng dụng.
4. **Có thể giữ bằng chứng nào?** Xuất nhật ký liên quan trước khi hết thời hạn lưu trữ.

Nếu phiên đăng nhập không có lời giải thích hợp lý, hãy thu hồi phiên hoạt động, đổi thông tin đăng nhập, kiểm tra MFA và làm theo quy trình xử lý sự cố. Tránh chia sẻ nhật ký thô trong bài viết công khai vì chúng có thể chứa địa chỉ, thông tin thiết bị hoặc token.


[[encrypted:eyJ2IjoxLCJhbGciOiJBRVMtR0NNIiwia2RmIjoiUEJLREYyLVNIQTI1NiIsIml0ZXIiOjIwMDAwMCwic2FsdCI6Il9GdzkzdENmTXNHSDVRM29aMTRGMVEiLCJub25jZSI6IkFIYVdHNEhocTBqNThWRE4iLCJjaXBoZXJ0ZXh0IjoiVGc5Ynd5SG5xUGFXTnJmSmwxczI5OVlFZHFSV3BFLWxLcjJMc1pkb3dhakF3Nmo1NnFDekF6bW5VNm1oSVJlbm9Od3JuVFRKU1pFaTh6MjJESzR2NXpsNmluMkxYLTdHSDdBSzlsdGNDbjQzQ2lsMjVKSkFSS1lDMG10dUtSSXRpcDhlZk1zMGFhN1FWQUpEWlM4QTlpMWZxNW5QYTZoZHdjTFBuQWhlZmtxWkJRSy1lRS1ZRTdIbkNXX21PUHRPdWZIemhveHNKWmhWRll4SnVMUVktVXI3LXEtMEgxbmkzY0NtekVQZXFpNlRHOTlSVHpWWDZ3dnM0SW8tZVNSeWZINWgxTF9KaV9tWVhJeTNPSlhGZ19qNUQzVnNieGJzc3duWDVIb1pMVXlMNFc3T2lBdS1kS01zeEpUU29uUzBZMDVRTFVLdFg4NTdxZXEyamlyaHhPMkZUc0JxTG1Vb1k1VGFtNWJZUGRxeXJ0OHUtYV9GY01WUXl2bkVha1NNT2Nlb19ETDZOV2liVWhNbDNYRE1hb2NlU3ZEalM1aWtWMFhoTlJqdDhtNE1tNWNNR2NZUUJzMHRhQjRjVm5IM1ZQRTFoWk1EbGUxTHBLWkhjRFVKcmtLQ0pVWWtzaXZYZTlYcktNZHZiRWlGcExoZGpGTXY0Q09zWVJHN0xMLVhNdUtYMWoyUEtNRkFmYmVQTExsdElkUTFIV0E4NEhiNnBXc3ZPNWhGUWRWWW9aYkhEczl5VXZpVzh2aVJtV1hnekNOdnpWeG9PR0JyU3NKUnNfa2U4blExYmx4ZndmdmdCcEg3eW1ubmhHSUM4ZjRoRVB1bXFfbkh4WVRLZ3ZyUGN5alk4c2VYZXl3dzNwdnN2WUNGaFV1azVqeksyWmQ1eFVfVF80SkdwNUs1Y2pGZkNMaWQ3eDZiZUFUeUwxMGxxQXB5UnZ2bDBfMVE1QjQwQUhmeC1CRU5SMjdaR1JTb1dQcjVPVzRQdEVZc0RHOV9fRk5yWEl1b1RnX1VXVFN4UTE3SndLRGtHOXJIUFBpakF1ZXZJVkk4eUVxeEpwT2RIWW5tMks1TUR6YUxyN3NzVm9aLTBYM2Y0OHpUTmV5aTh5VDhhVXRmbFlmZ09UdFZ4bUpES01EajB3TmxlX1F2QXNRTVFuMWVBR0FrYUg5VkxHZnZETF9wM1BwYWN3OTNxa1dVUWZmY2dTdDBwa1BDRmJoSV91cXR1RHlpcTc5YU9NcjVJVENMY2NRVzNGekV4dmJQMVZMSlo1SVY2OS1ZYXZvcjBoV05vVHlMY0xWMW5kSDQ3Z2JMTFhVNkc0Z1hKSWdvcGFrQlBiMzR6MFlFTXgwNlkxZG9FelkweHp2YVBha1g4UXZPdlppMG5VS1JlSHZGanJHOElaUE9nUjgxNGcifQ]]


Danh sách này được giữ ngắn có chủ đích. Mười phút đầu có quy trình lặp lại được thường có ích hơn một danh sách dài khó theo khi đang gấp.
