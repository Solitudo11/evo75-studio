use hidapi::HidApi;

fn main() {
    let api = HidApi::new().expect("HidApi::new");
    println!("--- HID devices ---");
    for d in api.device_list() {
        println!(
            "vid={:04x} pid={:04x} up={:04x} usage={:04x} iface={} path={} product={:?}",
            d.vendor_id(),
            d.product_id(),
            d.usage_page(),
            d.usage(),
            d.interface_number(),
            d.path().to_string_lossy(),
            d.product_string()
        );
    }

    for d in api.device_list() {
        if d.vendor_id() == 0x36b0 && d.usage_page() == 0xff60 {
            println!("--- probe {:04x}:{:04x} ---", d.vendor_id(), d.product_id());
            match api.open_path(d.path()) {
                Ok(dev) => {
                    let mut report = [0u8; 33];
                    report[1] = 0x01; // get protocol version
                    match dev.write(&report) {
                        Ok(n) => println!("write ok n={}", n),
                        Err(e) => println!("write err {}", e),
                    }
                    let mut buf = [0u8; 64];
                    match dev.read_timeout(&mut buf, 1000) {
                        Ok(n) => println!("read n={} data={:02x?}", n, &buf[..n]),
                        Err(e) => println!("read err {}", e),
                    }
                }
                Err(e) => println!("open err {}", e),
            }
        }
    }
}
