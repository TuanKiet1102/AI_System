const parseNumber = (val) => {
    if (typeof val === 'number') return val;
    if (!val) return 0;
    // Bỏ tất cả ký tự không phải số và dấu trừ
    const clean = val.toString().replace(/[^\d\-]/g, '');
    return Number(clean) || 0;
};

const cleanSheetName = (name) => {
    if (!name) return 'Chưa xếp phòng';
    let clean = name.replace(/[\\\/\?\*\:\[\]]/g, '');
    if (clean.length > 31) {
        clean = clean.substring(0, 31);
    }
    return clean || 'Phòng ban';
};

export const exportBangLuongToExcel = (danhSachLuong, thang, nam) => {
    let xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:html="http://www.w3.org/TR/REC-html40">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal">
   <Alignment ss:Vertical="Center"/>
   <Borders/>
   <Font ss:FontName="Calibri" ss:Size="11" ss:Color="#000000"/>
  </Style>
  <Style ss:ID="Header">
   <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#1e293b" ss:Pattern="Solid"/>
   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#475569"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#475569"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#475569"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#475569"/>
   </Borders>
  </Style>
  <Style ss:ID="Title">
   <Font ss:FontName="Calibri" ss:Size="16" ss:Bold="1" ss:Color="#0f172a"/>
   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
  </Style>
  <Style ss:ID="DataCell">
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
   </Borders>
  </Style>
  <Style ss:ID="DataCellNumber">
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
   </Borders>
   <NumberFormat ss:Format="#,##0"/>
  </Style>
  <Style ss:ID="DataCellMoney">
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
   </Borders>
   <NumberFormat ss:Format="#,##0&quot;đ&quot;"/>
  </Style>
 </Styles>
`;

    const generateWorksheetContent = (rows, titleText) => {
        let sheetXml = `  <Table>
   <Column ss:Width="80"/>
   <Column ss:Width="150"/>
   <Column ss:Width="120"/>
   <Column ss:Width="80"/>
   <Column ss:Width="110"/>
   <Column ss:Width="110"/>
   <Column ss:Width="110"/>
   <Column ss:Width="110"/>
   <Column ss:Width="110"/>
   <Column ss:Width="110"/>
   <Column ss:Width="110"/>
   <Column ss:Width="110"/>
   <Column ss:Width="120"/>
   <Row ss:Height="40">
    <Cell ss:MergeAcross="12" ss:StyleID="Title"><Data ss:Type="String">${titleText}</Data></Cell>
   </Row>
   <Row ss:Height="25">
    <Cell ss:StyleID="Header"><Data ss:Type="String">Mã NV</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Họ Tên</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Phòng Ban</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Hệ Số Lương</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Lương Cơ Bản</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Lương Ngày Công</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Tăng Ca (OT)</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Thưởng &amp; Điều chỉnh tăng</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Khấu Trừ Thiếu Giờ</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Khấu Trừ Bảo Hiểm</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Khấu Trừ Tạm Ứng</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Phạt &amp; Khấu trừ giảm</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Thực Lĩnh</Data></Cell>
   </Row>
`;

        rows.forEach(r => {
            sheetXml += `   <Row ss:Height="20">
    <Cell ss:StyleID="DataCell"><Data ss:Type="String">${r.manhanvien}</Data></Cell>
    <Cell ss:StyleID="DataCell"><Data ss:Type="String">${r.hoten}</Data></Cell>
    <Cell ss:StyleID="DataCell"><Data ss:Type="String">${r.tenphongban || 'Chưa xếp phòng'}</Data></Cell>
    <Cell ss:StyleID="DataCellNumber"><Data ss:Type="Number">${r.hesoluong}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${r.luongcoban}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${r.tienngaycong}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${r.tientangca}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${r.truylinh || 0}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${r.giamtruthoigian}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${r.tienbaohiem}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${r.khautrutamung}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${r.truythu || 0}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${r.thuclinh}</Data></Cell>
   </Row>\n`;
        });

        sheetXml += `  </Table>\n`;
        return sheetXml;
    };

    xml += ` <Worksheet ss:Name="Tổng">
${generateWorksheetContent(danhSachLuong, `BẢNG LƯƠNG TỔNG HỢP - THÁNG ${thang}/${nam}`)}
 </Worksheet>\n`;

    const groups = {};
    danhSachLuong.forEach(r => {
        const pb = r.tenphongban || 'Chưa xếp phòng';
        if (!groups[pb]) groups[pb] = [];
        groups[pb].push(r);
    });

    Object.keys(groups).forEach(pb => {
        const cleanName = cleanSheetName(pb);
        xml += ` <Worksheet ss:Name="${cleanName}">
${generateWorksheetContent(groups[pb], `BẢNG LƯƠNG - PHÒNG: ${pb.toUpperCase()} - THÁNG ${thang}/${nam}`)}
 </Worksheet>\n`;
    });

    xml += `</Workbook>`;

    const blob = new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Bang_Luong_Thang_${thang}_${nam}.xml`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

export const exportBangCongToExcel = (danhSachCong, thang, nam) => {
    const soNgayTrongThang = new Date(nam, thang, 0).getDate();
    const headers = ["Mã NV", "Họ Tên", "Phòng Ban", ...Array.from({ length: soNgayTrongThang }, (_, i) => i + 1), "Tổng Công", "Tổng OT", "Đi Muộn", "Về Sớm"];

    let xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:html="http://www.w3.org/TR/REC-html40">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal">
   <Alignment ss:Vertical="Center"/>
   <Borders/>
   <Font ss:FontName="Calibri" ss:Size="11" ss:Color="#000000"/>
  </Style>
  <Style ss:ID="Header">
   <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#1e293b" ss:Pattern="Solid"/>
   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#475569"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#475569"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#475569"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#475569"/>
   </Borders>
  </Style>
  <Style ss:ID="Title">
   <Font ss:FontName="Calibri" ss:Size="16" ss:Bold="1" ss:Color="#0f172a"/>
   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
  </Style>
  <Style ss:ID="DataCell">
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
   </Borders>
  </Style>
  <Style ss:ID="DataCellCenter">
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
   </Borders>
   <Alignment ss:Horizontal="Center"/>
  </Style>
 </Styles>
`;

    const generateWorksheetContent = (rows, titleText) => {
        let sheetXml = `  <Table>
   <Column ss:Width="80"/>
   <Column ss:Width="150"/>
   <Column ss:Width="120"/>
`;
        for (let d = 1; d <= soNgayTrongThang; d++) {
            sheetXml += `   <Column ss:Width="40"/>\n`;
        }
        sheetXml += `   <Column ss:Width="80"/>
   <Column ss:Width="80"/>
   <Column ss:Width="80"/>
   <Column ss:Width="80"/>
   <Row ss:Height="40">
    <Cell ss:MergeAcross="${headers.length - 1}" ss:StyleID="Title"><Data ss:Type="String">${titleText}</Data></Cell>
   </Row>
   <Row ss:Height="25">
`;
        headers.forEach(h => {
            sheetXml += `    <Cell ss:StyleID="Header"><Data ss:Type="String">${h}</Data></Cell>\n`;
        });
        sheetXml += `   </Row>\n`;

        rows.forEach(r => {
            sheetXml += `   <Row ss:Height="20">
    <Cell ss:StyleID="DataCell"><Data ss:Type="String">${r.manhanvien}</Data></Cell>
    <Cell ss:StyleID="DataCell"><Data ss:Type="String">${r.hoten}</Data></Cell>
    <Cell ss:StyleID="DataCell"><Data ss:Type="String">${r.tenphongban || 'Chưa xếp phòng'}</Data></Cell>
`;
            for (let day = 1; day <= soNgayTrongThang; day++) {
                const duLieuNgay = r.chi_tiet_cong?.find(c => {
                    const d = new Date(c.ngay);
                    return d.getDate() === day && (d.getMonth() + 1) === thang;
                });
                
                const homNay = new Date();
                const ngayDangCheck = new Date(nam, thang - 1, day);
                const isTuongLai = ngayDangCheck > new Date(homNay.getFullYear(), homNay.getMonth(), homNay.getDate());
                
                let text = isTuongLai ? '-' : 'Khong';
                if (duLieuNgay) {
                    text = duLieuNgay.comat;
                }
                sheetXml += `    <Cell ss:StyleID="DataCellCenter"><Data ss:Type="String">${text}</Data></Cell>\n`;
            }

            sheetXml += `    <Cell ss:StyleID="DataCellCenter"><Data ss:Type="Number">${r.tongngaycong}</Data></Cell>
    <Cell ss:StyleID="DataCellCenter"><Data ss:Type="String">${r.tonggiotangca || 0}h</Data></Cell>
    <Cell ss:StyleID="DataCellCenter"><Data ss:Type="String">${r.tongphuttre || 0}m</Data></Cell>
    <Cell ss:StyleID="DataCellCenter"><Data ss:Type="String">${r.tongphutsom || 0}m</Data></Cell>
   </Row>\n`;
        });

        sheetXml += `  </Table>\n`;
        return sheetXml;
    };

    xml += ` <Worksheet ss:Name="Tổng">
${generateWorksheetContent(danhSachCong, `BẢNG CÔNG TỔNG HỢP - THÁNG ${thang}/${nam}`)}
 </Worksheet>\n`;

    const groups = {};
    danhSachCong.forEach(r => {
        const pb = r.tenphongban || 'Chưa xếp phòng';
        if (!groups[pb]) groups[pb] = [];
        groups[pb].push(r);
    });

    Object.keys(groups).forEach(pb => {
        const cleanName = cleanSheetName(pb);
        xml += ` <Worksheet ss:Name="${cleanName}">
${generateWorksheetContent(groups[pb], `BẢNG CÔNG - PHÒNG: ${pb.toUpperCase()} - THÁNG ${thang}/${nam}`)}
 </Worksheet>\n`;
    });

    xml += `</Workbook>`;

    const blob = new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Bang_Cong_Thang_${thang}_${nam}.xml`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

export const exportAuditReportToExcel = (auditData, thang, nam) => {
    let xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:html="http://www.w3.org/TR/REC-html40">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal">
   <Alignment ss:Vertical="Center"/>
   <Borders/>
   <Font ss:FontName="Calibri" ss:Size="11" ss:Color="#000000"/>
  </Style>
  <Style ss:ID="Header">
   <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#1e293b" ss:Pattern="Solid"/>
   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#475569"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#475569"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#475569"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#475569"/>
   </Borders>
  </Style>
  <Style ss:ID="Title">
   <Font ss:FontName="Calibri" ss:Size="16" ss:Bold="1" ss:Color="#0f172a"/>
   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
  </Style>
  <Style ss:ID="DataCell">
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
   </Borders>
  </Style>
  <Style ss:ID="DataCellNumber">
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
   </Borders>
   <NumberFormat ss:Format="#,##0"/>
  </Style>
  <Style ss:ID="DataCellMoney">
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
   </Borders>
   <NumberFormat ss:Format="#,##0&quot;đ&quot;"/>
  </Style>
  <Style ss:ID="DataCellFloat">
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
   </Borders>
   <NumberFormat ss:Format="#,##0.00"/>
  </Style>
 </Styles>
`;

    const headers = [
        "Mã nhân viên", "Họ và tên", "Phòng ban", "Lương cơ bản", "Hệ số bậc lương", "Đơn giá công ngày", "Đơn giá công giờ",
        "Ngày công chuẩn", "Ngày công thực tế", "Ngày nghỉ phép năm", "Ngày nghỉ Lễ/Tết", "Tổng ngày tính lương", "Tổng tiền công ngày",
        "Giờ làm thêm ngày thường", "Tiền làm thêm ngày thường", "Giờ làm thêm Chủ Nhật", "Tiền làm thêm Chủ Nhật", "Giờ làm thêm Ngày Lễ", "Tiền làm thêm Ngày Lễ", "Tổng tiền làm thêm giờ",
        "Thưởng & Điều chỉnh tăng", "Tổng thu nhập (Gross)",
        "Phút đi muộn/về sớm", "Trừ đi muộn, về sớm", "Khấu trừ bảo hiểm (10.5%)", "Tạm ứng trong tháng", "Phạt & Khấu trừ giảm", "Tổng các khoản giảm trừ",
        "Thực lĩnh nháp", "Thực lĩnh cuối tháng", "Nợ gối đầu chuyển tháng sau"
    ];

    const generateWorksheetContent = (rows, titleText) => {
        let sheetXml = `  <Table>
`;
        for (let i = 0; i < headers.length; i++) {
            let width = 110;
            if (i === 0) width = 80;
            if (i === 1) width = 150;
            if (i === 2) width = 120;
            sheetXml += `   <Column ss:Width="${width}"/>\n`;
        }
        sheetXml += `   <Row ss:Height="40">
    <Cell ss:MergeAcross="${headers.length - 1}" ss:StyleID="Title"><Data ss:Type="String">${titleText}</Data></Cell>
   </Row>
   <Row ss:Height="25">
`;
        headers.forEach(h => {
            sheetXml += `    <Cell ss:StyleID="Header"><Data ss:Type="String">${h}</Data></Cell>\n`;
        });
        sheetXml += `   </Row>\n`;

        rows.forEach(r => {
            sheetXml += `   <Row ss:Height="20">
    <Cell ss:StyleID="DataCell"><Data ss:Type="String">${r.maNhanvien}</Data></Cell>
    <Cell ss:StyleID="DataCell"><Data ss:Type="String">${r.hoTen}</Data></Cell>
    <Cell ss:StyleID="DataCell"><Data ss:Type="String">${r.tenPhongBan}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${parseNumber(r.luongCoban)}</Data></Cell>
    <Cell ss:StyleID="DataCellFloat"><Data ss:Type="Number">${r.heSoLuong}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${parseNumber(r.luongNgay)}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${parseNumber(r.luongGio)}</Data></Cell>
    <Cell ss:StyleID="DataCellNumber"><Data ss:Type="Number">${r.ngayCongChuan}</Data></Cell>
    <Cell ss:StyleID="DataCellFloat"><Data ss:Type="Number">${r.ngayDiLamThucTe}</Data></Cell>
    <Cell ss:StyleID="DataCellNumber"><Data ss:Type="Number">${r.ngayNghiPhep}</Data></Cell>
    <Cell ss:StyleID="DataCellNumber"><Data ss:Type="Number">${r.ngayNghiLe}</Data></Cell>
    <Cell ss:StyleID="DataCellFloat"><Data ss:Type="Number">${r.tongNgayTinhLuong}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${parseNumber(r.tienNgayCong)}</Data></Cell>
    <Cell ss:StyleID="DataCellFloat"><Data ss:Type="Number">${r.tangcangaythuong}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${parseNumber(r.tientangcangaythuong)}</Data></Cell>
    <Cell ss:StyleID="DataCellFloat"><Data ss:Type="Number">${r.tangcachunhat}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${parseNumber(r.tientangcachunhat)}</Data></Cell>
    <Cell ss:StyleID="DataCellFloat"><Data ss:Type="Number">${r.tangcangayle}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${parseNumber(r.tientangcangayle)}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${parseNumber(r.tientangca)}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${parseNumber(r.thucThuongKPI)}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${parseNumber(r.tongThuNhapGross)}</Data></Cell>
    <Cell ss:StyleID="DataCellNumber"><Data ss:Type="Number">${r.tongPhutTreSom}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${parseNumber(r.giamtruThoigian)}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${parseNumber(r.tienBaohiem)}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${parseNumber(r.khautruTamung)}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${parseNumber(r.tienTruyThu)}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${parseNumber(r.tongCacKhoanGiamTru)}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${parseNumber(r.thucLinhNhaphienTai)}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${parseNumber(r.thucLinhChinhThuc)}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${parseNumber(r.noGoiDauThangSau)}</Data></Cell>
   </Row>\n`;
        });

        sheetXml += `  </Table>\n`;
        return sheetXml;
    };

    xml += ` <Worksheet ss:Name="Tổng Đối Soát">
${generateWorksheetContent(auditData, `BẢNG ĐỐI SOÁT LƯƠNG CHI TIẾT - THÁNG ${thang}/${nam}`)}
 </Worksheet>\n`;

    xml += `</Workbook>`;

    const blob = new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Doi_Soat_Luong_Thang_${thang}_${nam}.xml`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

export const exportExceptionReportToExcel = (auditData, thang, nam) => {
    let xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:html="http://www.w3.org/TR/REC-html40">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal">
   <Alignment ss:Vertical="Center"/>
   <Borders/>
   <Font ss:FontName="Calibri" ss:Size="11" ss:Color="#000000"/>
  </Style>
  <Style ss:ID="Header">
   <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#1e293b" ss:Pattern="Solid"/>
   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#475569"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#475569"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#475569"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#475569"/>
   </Borders>
  </Style>
  <Style ss:ID="Title">
   <Font ss:FontName="Calibri" ss:Size="16" ss:Bold="1" ss:Color="#0f172a"/>
   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
  </Style>
  <Style ss:ID="DataCell">
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
   </Borders>
  </Style>
  <Style ss:ID="DataCellNumber">
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
   </Borders>
   <NumberFormat ss:Format="#,##0"/>
  </Style>
  <Style ss:ID="DataCellMoney">
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#e2e8f0"/>
   </Borders>
   <NumberFormat ss:Format="#,##0&quot;đ&quot;"/>
  </Style>
  <Style ss:ID="AlertStyle">
   <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#991b1b"/>
   <Interior ss:Color="#fef2f2" ss:Pattern="Solid"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#dc2626"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#dc2626"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#dc2626"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#dc2626"/>
   </Borders>
  </Style>
  <Style ss:ID="SuccessStyle">
   <Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#166534"/>
   <Interior ss:Color="#f0fdf4" ss:Pattern="Solid"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#bbf7d0"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#bbf7d0"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#bbf7d0"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#bbf7d0"/>
   </Borders>
  </Style>
 </Styles>
`;

    const headers = [
        "Mã NV", "Họ và Tên",
        "[DB] Giờ OT Ngày Thường", "[UI] Giờ OT Ngày Thường", "Đối Soát Giờ OT",
        "[DB] Tiền Tăng Ca", "[UI] Tổng Tiền OT", "Đối Soát Tiền OT",
        "[DB] Phút Đi Muộn / Về Sớm", "[UI] Phút Đi Muộn / Về Sớm",
        "[DB] Khấu Trừ Thiếu Giờ", "[UI] Khấu Trừ Thiếu Giờ", "Đối Soát Khấu Trừ"
    ];

    let sheetXml = `  <Table>
`;
    for (let i = 0; i < headers.length; i++) {
        let width = 140;
        if (i === 0) width = 80;
        if (i === 1) width = 160;
        sheetXml += `   <Column ss:Width="${width}"/>\n`;
    }
    sheetXml += `   <Row ss:Height="40">
    <Cell ss:MergeAcross="${headers.length - 1}" ss:StyleID="Title"><Data ss:Type="String">BÁO CÁO ĐỐI CHIẾU CHÉO HỆ THỐNG LƯƠNG - THÁNG ${thang}/${nam}</Data></Cell>
   </Row>
   <Row ss:Height="25">
`;
    headers.forEach(h => {
        sheetXml += `    <Cell ss:StyleID="Header"><Data ss:Type="String">${h}</Data></Cell>\n`;
    });
    sheetXml += `   </Row>\n`;

    auditData.forEach(r => {
        // So sánh giờ OT
        const gioKhop = (Number(r.tangcangaythuongdb) === Number(r.tangcangaythuong));
        const ketQuaGio = gioKhop ? "KHỚP" : "LỆCH LOGIC ĐỒNG BỘ UI/DB";
        const styleGio = gioKhop ? "SuccessStyle" : "AlertStyle";

        // So sánh tiền OT
        const tienOtKhop = (Number(r.tientangcadb) === Number(r.tientangca));
        const ketQuaTien = tienOtKhop ? "KHỚP" : "LỆCH LOGIC TÍNH LƯƠNG TĂNG CA";
        const styleTien = tienOtKhop ? "SuccessStyle" : "AlertStyle";

        // So sánh Khấu Trừ Thiếu Giờ
        const giamTruKhop = (Number(r.giamtruthoigiandb) === Number(r.giamtruThoigian));
        const ketQuaGiamTru = giamTruKhop ? "KHỚP" : "LỆCH LOGIC KHẤU TRỪ";
        const styleGiamTru = giamTruKhop ? "SuccessStyle" : "AlertStyle";

        sheetXml += `   <Row ss:Height="22">
    <Cell ss:StyleID="DataCell"><Data ss:Type="String">${r.maNhanvien}</Data></Cell>
    <Cell ss:StyleID="DataCell"><Data ss:Type="String">${r.hoTen}</Data></Cell>
    
    <Cell ss:StyleID="DataCellNumber"><Data ss:Type="Number">${r.tangcangaythuongdb}</Data></Cell>
    <Cell ss:StyleID="DataCellNumber"><Data ss:Type="Number">${r.tangcangaythuong}</Data></Cell>
    <Cell ss:StyleID="${styleGio}"><Data ss:Type="String">${ketQuaGio}</Data></Cell>
    
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${r.tientangcadb}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${r.tientangca}</Data></Cell>
    <Cell ss:StyleID="${styleTien}"><Data ss:Type="String">${ketQuaTien}</Data></Cell>
    
    <Cell ss:StyleID="DataCellNumber"><Data ss:Type="Number">${r.tongphuttresomdb}</Data></Cell>
    <Cell ss:StyleID="DataCellNumber"><Data ss:Type="Number">${r.tongPhutTreSom}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${r.giamtruthoigiandb}</Data></Cell>
    <Cell ss:StyleID="DataCellMoney"><Data ss:Type="Number">${r.giamtruThoigian}</Data></Cell>
    <Cell ss:StyleID="${styleGiamTru}"><Data ss:Type="String">${ketQuaGiamTru}</Data></Cell>
   </Row>\n`;
    });

    sheetXml += `  </Table>\n`;

    xml += ` <Worksheet ss:Name="Đối Chiếu Hệ Thống">
${sheetXml}
 </Worksheet>\n`;

    xml += `</Workbook>`;

    const blob = new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Doi_Chieu_He_Thong_Thang_${thang}_${nam}.xml`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
