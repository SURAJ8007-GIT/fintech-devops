resource "local_file" "test_file" {
  content  = "Hello Suraj 🚀 Terraform is working!"
  filename = "${path.module}/output.txt"
}